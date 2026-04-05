/**
 * 게임 상태 관리
 * 서버 메모리 내 게임 인스턴스를 관리한다 (Redis pub/sub 확장 가능)
 */

const STARTING_HP = 100;
const STARTING_HAND_SIZE = 5;
const DRAW_PER_TURN = 2;

class GameState {
  constructor(gameId, players) {
    this.gameId = gameId;
    this.status = 'waiting'; // waiting | in_progress | finished
    this.turnNumber = 0;
    this.currentTurnIndex = 0;
    this.karmaTargetUserId = null;
    this.winner = null;

    // players: [{ userId, username, deck: CardData[], socketId, isBot? }]
    this.players = players.map(p => ({
      userId: p.userId,
      username: p.username,
      hp: STARTING_HP,
      hand: [],
      fieldCards: [], // 장착된 방어 카드
      deck: [...p.deck],
      isEliminated: false,
      socketId: p.socketId,
      isBot: p.isBot || false,
    }));
  }

  start() {
    this.status = 'in_progress';

    // 초기 패 지급
    for (const player of this.players) {
      this._dealCards(player, STARTING_HAND_SIZE);
    }

    // 첫 번째 플레이어 턴 시작
    return this._beginTurn();
  }

  _beginTurn() {
    this.turnNumber++;

    // 탈락자 건너뜀
    while (this.players[this.currentTurnIndex].isEliminated) {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    }

    const currentPlayer = this.players[this.currentTurnIndex];
    const activePlayers = this._getActivePlayers();

    // 카드 드로우
    const drawnCards = this._dealCards(currentPlayer, DRAW_PER_TURN);

    // 업보(Karma) 대상 랜덤 선정 (현재 플레이어 제외)
    const others = activePlayers.filter(p => p.userId !== currentPlayer.userId);
    if (others.length > 0) {
      const karmaTarget = others[Math.floor(Math.random() * others.length)];
      this.karmaTargetUserId = karmaTarget.userId;
    } else {
      this.karmaTargetUserId = null;
    }

    return {
      currentTurnUserId: currentPlayer.userId,
      karmaTargetUserId: this.karmaTargetUserId,
      drawnCards,
    };
  }

  _dealCards(player, count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (player.deck.length === 0) break;
      const card = player.deck.shift();
      player.hand.push(card);
      drawn.push(card);
    }
    return drawn;
  }

  getCurrentPlayer() {
    return this.players[this.currentTurnIndex];
  }

  getPlayer(userId) {
    return this.players.find(p => p.userId === userId);
  }

  _getActivePlayers() {
    return this.players.filter(p => !p.isEliminated);
  }

  endTurn() {
    const activePlayers = this._getActivePlayers();

    // 덱 소진 승리 조건 체크
    const allDecksEmpty = activePlayers.every(p => p.deck.length === 0 && p.hand.length === 0);
    if (allDecksEmpty) {
      const winner = activePlayers.reduce((max, p) => (p.hp > max.hp ? p : max), activePlayers[0]);
      return { turnResult: null, gameOver: this._finishGame(winner) };
    }

    // 다음 활성 플레이어로 이동
    do {
      this.currentTurnIndex = (this.currentTurnIndex + 1) % this.players.length;
    } while (this.players[this.currentTurnIndex].isEliminated);

    return { turnResult: this._beginTurn(), gameOver: null };
  }

  eliminatePlayer(userId) {
    const player = this.getPlayer(userId);
    if (player) {
      player.isEliminated = true;
      player.hp = 0;
      player.hand = [];
      player.fieldCards = [];
    }

    const activePlayers = this._getActivePlayers();
    if (activePlayers.length === 1) {
      return this._finishGame(activePlayers[0]);
    }
    return null;
  }

  _finishGame(winner) {
    this.status = 'finished';
    this.winner = { userId: winner.userId, username: winner.username };

    const standings = this.players
      .map(p => ({ userId: p.userId, username: p.username, hp: p.hp, isEliminated: p.isEliminated }))
      .sort((a, b) => {
        if (!a.isEliminated && b.isEliminated) return -1;
        if (a.isEliminated && !b.isEliminated) return 1;
        return b.hp - a.hp;
      })
      .map((p, idx) => ({ ...p, placement: idx + 1 }));

    return { winner: this.winner, standings };
  }

  // 공개 가능한 상태 스냅샷 반환 (패 정보 제외)
  toPublicState() {
    return {
      gameId: this.gameId,
      status: this.status,
      turnNumber: this.turnNumber,
      currentTurnUserId: this.getCurrentPlayer()?.userId || null,
      karmaTargetUserId: this.karmaTargetUserId,
      winner: this.winner,
      players: this.players.map(p => ({
        userId: p.userId,
        username: p.username,
        hp: p.hp,
        handSize: p.hand.length,
        deckSize: p.deck.length,
        fieldCards: p.fieldCards,
        isEliminated: p.isEliminated,
        isKarmaTarget: p.userId === this.karmaTargetUserId,
      })),
    };
  }

  // 특정 플레이어에게만 보여줄 패 정보
  toPrivateState(userId) {
    const player = this.getPlayer(userId);
    return {
      ...this.toPublicState(),
      myHand: player ? player.hand : [],
    };
  }
}

module.exports = GameState;
