/**
 * 게임 룸 관리 - 진행 중인 게임 인스턴스 관리
 */

const { randomUUID } = require('crypto');
const GameState = require('../game/gameState');
const engine = require('../game/engine');
const botLogic = require('../game/botLogic');
const { PrismaClient } = require('@prisma/client');
const config = require('../config');

const {
  GAME_START,
  GAME_STATE,
  GAME_OVER,
  TURN_START,
  CARD_PLAY,
  CARD_EFFECT,
  PLAYER_ELIMINATED,
  GAME_ERROR,
  TURN_END,
} = require('../../../shared/constants/events');

const prisma = new PrismaClient();

class GameRoomManager {
  constructor() {
    this.rooms = new Map(); // gameId -> { state: GameState, io, dbSessionId }
    this.playerToRoom = new Map(); // userId -> gameId
  }

  setIO(io) {
    this.io = io;
  }

  async createRoom(players) {
    const gameId = randomUUID();

    // 실제 플레이어만 DB에 기록 (봇 제외)
    const humanPlayers = players.filter(p => !p.isBot);
    const dbSession = await prisma.game.create({
      data: {
        participants: {
          create: humanPlayers.map(p => ({
            user_id: p.userId,
            deck_id: p.deckId || 1,
          })),
        },
      },
    });

    const gameState = new GameState(gameId, players);
    this.rooms.set(gameId, { state: gameState, dbSessionId: dbSession.id });

    for (const p of players) {
      this.playerToRoom.set(p.userId, gameId);
    }

    return gameId;
  }

  async startRoom(gameId) {
    const room = this.rooms.get(gameId);
    if (!room) return;

    const { state } = room;
    const turnResult = state.start();

    // 실제 플레이어만 소켓 룸에 참여
    for (const player of state.players) {
      if (player.isBot) continue;
      const socket = this.io.sockets.sockets.get(player.socketId);
      if (socket) socket.join(gameId);
    }

    // 게임 시작 이벤트 전송 (각 실제 플레이어에게 private state)
    for (const player of state.players) {
      if (player.isBot) continue;
      const socket = this.io.sockets.sockets.get(player.socketId);
      if (socket) {
        socket.emit(GAME_START, state.toPrivateState(player.userId));
      }
    }

    // 첫 턴 시작
    this._broadcastTurnStart(gameId, turnResult);

    // 첫 턴이 봇이면 즉시 실행
    if (state.getCurrentPlayer()?.isBot) {
      await this._executeBotTurn(gameId);
    }
  }

  _broadcastTurnStart(gameId, turnResult) {
    this.io.to(gameId).emit(TURN_START, {
      currentTurnUserId: turnResult.currentTurnUserId,
      karmaTargetUserId: turnResult.karmaTargetUserId,
    });

    // 현재 플레이어가 실제 사람인 경우에만 드로우 카드 전송
    const room = this.rooms.get(gameId);
    if (!room) return;
    const currentPlayer = room.state.getPlayer(turnResult.currentTurnUserId);
    if (currentPlayer && !currentPlayer.isBot) {
      const socket = this.io.sockets.sockets.get(currentPlayer.socketId);
      if (socket) {
        socket.emit(CARD_PLAY, { drawnCards: turnResult.drawnCards });
      }
    }
  }

  async handleCardPlay(gameId, actingUserId, cardId, targetUserId) {
    const room = this.rooms.get(gameId);
    if (!room) return { error: '게임 룸을 찾을 수 없습니다.' };

    const { state } = room;

    if (state.status !== 'in_progress') {
      return { error: '진행 중인 게임이 아닙니다.' };
    }

    const result = engine.playCard(state, actingUserId, cardId, targetUserId);
    if (!result.success) {
      return { error: result.error };
    }

    // 카드 효과 브로드캐스트
    this.io.to(gameId).emit(CARD_EFFECT, {
      ...result.result,
      gameState: state.toPublicState(),
    });

    // 탈락자 처리
    for (const elim of result.eliminated) {
      this.io.to(gameId).emit(PLAYER_ELIMINATED, {
        userId: elim.userId,
        username: elim.username,
      });

      if (elim.gameOver) {
        await this._handleGameOver(gameId, elim.gameOver);
        return { success: true };
      }
    }

    return { success: true };
  }

  async handleTurnEnd(gameId, userId) {
    const room = this.rooms.get(gameId);
    if (!room) return;

    const { state } = room;
    if (state.getCurrentPlayer()?.userId !== userId) return;

    const { turnResult, gameOver } = state.endTurn();

    if (gameOver) {
      await this._handleGameOver(gameId, gameOver);
      return;
    }

    this.io.to(gameId).emit(GAME_STATE, state.toPublicState());
    this._broadcastTurnStart(gameId, turnResult);

    // 다음 플레이어가 봇이면 봇 턴 자동 실행
    if (state.getCurrentPlayer()?.isBot) {
      await this._executeBotTurn(gameId);
    }
  }

  /**
   * 봇 턴 실행 — 카드 플레이 후 자동으로 턴 종료
   */
  async _executeBotTurn(gameId) {
    const room = this.rooms.get(gameId);
    if (!room) return;

    const { state } = room;
    const bot = state.getCurrentPlayer();
    if (!bot?.isBot) return;

    let gameEnded = false;

    await botLogic.executeTurn(state, bot.userId, async (actionResult) => {
      if (gameEnded) return;

      // 카드 효과 브로드캐스트
      this.io.to(gameId).emit(CARD_EFFECT, {
        ...actionResult.result,
        gameState: state.toPublicState(),
      });

      // 탈락자 처리
      for (const elim of actionResult.eliminated) {
        this.io.to(gameId).emit(PLAYER_ELIMINATED, {
          userId: elim.userId,
          username: elim.username,
        });

        if (elim.gameOver) {
          gameEnded = true;
          await this._handleGameOver(gameId, elim.gameOver);
          return;
        }
      }
    });

    if (!gameEnded && state.status === 'in_progress') {
      await this.handleTurnEnd(gameId, bot.userId);
    }
  }

  async _handleGameOver(gameId, gameOverData) {
    const room = this.rooms.get(gameId);
    if (!room) return;

    const { state, dbSessionId } = room;

    // 실제 플레이어 순위만 DB 업데이트 (봇 제외)
    await prisma.$transaction(async tx => {
      await tx.game.update({
        where: { game_id: dbSessionId },
        data: { end_time: new Date() },
      });

      for (const standing of gameOverData.standings) {
        const player = state.getPlayer(standing.userId);
        if (player?.isBot) continue; // 봇은 DB 처리 건너뜀

        const isWinner = standing.userId === gameOverData.winner.userId;
        const scoreEarned = isWinner ? config.game.rankingPointsPerWin : 0;

        await tx.game_Participant.updateMany({
          where: { game_id: dbSessionId, user_id: standing.userId },
          data: { is_winner: isWinner, score_earned: scoreEarned },
        });

        const ranking = await tx.ranking.findUnique({ where: { user_id: standing.userId } });
        if (ranking) {
          const newTotal = ranking.total_games + 1;
          const prevWins = Math.round((Number(ranking.win_rate) / 100) * ranking.total_games);
          const newWins = prevWins + (isWinner ? 1 : 0);
          const newWinRate = parseFloat(((newWins / newTotal) * 100).toFixed(2));

          await tx.ranking.update({
            where: { user_id: standing.userId },
            data: {
              score: { increment: scoreEarned },
              total_games: { increment: 1 },
              win_rate: newWinRate,
            },
          });
        }
      }
    });

    this.io.to(gameId).emit(GAME_OVER, gameOverData);

    // 룸 정리
    for (const player of state.players) {
      this.playerToRoom.delete(player.userId);
    }
    this.rooms.delete(gameId);
  }

  getGameIdByUser(userId) {
    return this.playerToRoom.get(userId);
  }

  getRoom(gameId) {
    return this.rooms.get(gameId);
  }
}

module.exports = new GameRoomManager();
