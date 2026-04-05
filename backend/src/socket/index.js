/**
 * Socket.io 이벤트 핸들러 등록
 */

const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const config = require('../config');
const matchmaker = require('./matchmaker');
const gameRoom = require('./gameRoom');

const botLogic = require('../game/botLogic');

const {
  MATCH_FIND,
  MATCH_FIND_WITH_BOT,
  MATCH_CANCEL,
  MATCH_FOUND,
  MATCH_QUEUE_UPDATE,
  GAME_JOIN,
  GAME_STATE,
  CARD_PLAY,
  TURN_END,
  EMOTE_SEND,
  GAME_ERROR,
} = require('../../../shared/constants/events');

const prisma = new PrismaClient();

function setupSocket(io) {
  gameRoom.setIO(io);

  // JWT 인증 미들웨어
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('인증 토큰이 없습니다.'));

    try {
      const payload = jwt.verify(token, config.jwt.secret);
      socket.userId = payload.sub;
      socket.username = payload.displayName;
      next();
    } catch {
      next(new Error('유효하지 않은 토큰입니다.'));
    }
  });

  io.on('connection', async socket => {
    console.log(`[Socket] 연결: ${socket.username} (${socket.id})`);

    // 진행 중인 게임 재연결
    const existingGameId = gameRoom.getGameIdByUser(socket.userId);
    if (existingGameId) {
      const room = gameRoom.getRoom(existingGameId);
      if (room) {
        socket.join(existingGameId);
        const player = room.state.getPlayer(socket.userId);
        if (player) player.socketId = socket.id;
        socket.emit(GAME_STATE, room.state.toPrivateState(socket.userId));
      }
    }

    // 매칭 찾기
    socket.on(MATCH_FIND, async () => {
      try {
        // 유저의 첫 번째 덱 로드 (없으면 전체 카드 풀에서 기본 덱 구성)
        const userDeck = await prisma.deck.findFirst({
          where: { user_id: socket.userId },
          include: { deck_cards: { include: { card: true } } },
        });

        let deck = [];
        if (userDeck) {
          for (const dc of userDeck.deck_cards) {
            for (let i = 0; i < dc.quantity; i++) {
              deck.push(dc.card);
            }
          }
        }

        // 덱이 비어 있으면 기본 카드 제공 (개발/테스트용 — 공격/방어/특수 각 10장)
        if (deck.length < 10) {
          const defaultCards = await prisma.card.findMany({ take: 30 });
          deck = [...defaultCards];
        }

        // 덱 섞기
        deck = deck.sort(() => Math.random() - 0.5);

        const queueSize = matchmaker.enqueue({
          socketId: socket.id,
          userId: socket.userId,
          username: socket.username,
          deck,
        });

        socket.emit(MATCH_QUEUE_UPDATE, { queueSize });

        // 매칭 성사 처리 등록
        matchmaker.setMatchFoundCallback(async players => {
          const gameId = await gameRoom.createRoom(players);
          await gameRoom.startRoom(gameId);

          for (const p of players) {
            const s = io.sockets.sockets.get(p.socketId);
            if (s) s.emit(MATCH_FOUND, { gameId, players: players.map(x => ({ userId: x.userId, username: x.username })) });
          }
        });
      } catch (err) {
        console.error('[Socket] match:find error', err);
        socket.emit(GAME_ERROR, { message: '매칭 중 오류가 발생했습니다.' });
      }
    });

    // 봇과 바로 게임 시작 (실제 플레이어 1명 + 봇으로 playersPerRoom 채움)
    socket.on(MATCH_FIND_WITH_BOT, async () => {
      try {
        // 기존 매칭 큐에서 제거
        matchmaker.dequeue(socket.userId);

        // 덱 로드 (normal match와 동일)
        const userDeck = await prisma.deck.findFirst({
          where: { user_id: socket.userId },
          include: { deck_cards: { include: { card: true } } },
        });

        let deck = [];
        if (userDeck) {
          for (const dc of userDeck.deck_cards) {
            for (let i = 0; i < dc.quantity; i++) {
              deck.push(dc.card);
            }
          }
        }
        if (deck.length < 10) {
          const defaultCards = await prisma.card.findMany({ take: 30 });
          deck = [...defaultCards];
        }
        deck = deck.sort(() => Math.random() - 0.5);

        const humanPlayer = {
          socketId: socket.id,
          userId: socket.userId,
          username: socket.username,
          deck,
        };

        // 나머지 슬롯을 봇으로 채움 (playersPerRoom - 1개)
        const botCount = config.game.playersPerRoom - 1;
        const bots = botLogic.createBots(botCount);
        const players = [humanPlayer, ...bots];

        const gameId = await gameRoom.createRoom(players);
        await gameRoom.startRoom(gameId);

        socket.emit(MATCH_FOUND, {
          gameId,
          players: players.map(x => ({ userId: x.userId, username: x.username, isBot: x.isBot || false })),
        });
      } catch (err) {
        console.error('[Socket] match:find_with_bot error', err);
        socket.emit(GAME_ERROR, { message: '봇 게임 시작 중 오류가 발생했습니다.' });
      }
    });

    // 매칭 취소
    socket.on(MATCH_CANCEL, () => {
      matchmaker.dequeue(socket.userId);
    });

    // 카드 플레이
    socket.on(CARD_PLAY, async ({ gameId, cardId, targetUserId }) => {
      try {
        const result = await gameRoom.handleCardPlay(gameId, socket.userId, cardId, targetUserId);
        if (result?.error) {
          socket.emit(GAME_ERROR, { message: result.error });
        }
      } catch (err) {
        console.error('[Socket] card:play error', err);
        socket.emit(GAME_ERROR, { message: '카드 사용 중 오류가 발생했습니다.' });
      }
    });

    // 턴 종료
    socket.on(TURN_END, async ({ gameId }) => {
      try {
        await gameRoom.handleTurnEnd(gameId, socket.userId);
      } catch (err) {
        console.error('[Socket] turn:end error', err);
        socket.emit(GAME_ERROR, { message: '턴 종료 중 오류가 발생했습니다.' });
      }
    });

    // 이모티콘
    socket.on(EMOTE_SEND, ({ gameId, emote }) => {
      const room = gameRoom.getRoom(gameId);
      if (room) {
        io.to(gameId).emit(EMOTE_SEND, {
          userId: socket.userId,
          username: socket.username,
          emote,
        });
      }
    });

    // 연결 해제
    socket.on('disconnect', () => {
      matchmaker.dequeue(socket.userId);
      console.log(`[Socket] 연결 해제: ${socket.username}`);
    });
  });
}

module.exports = setupSocket;
