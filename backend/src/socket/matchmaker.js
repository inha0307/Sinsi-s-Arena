/**
 * 매치메이킹 - 4인 매칭 큐 관리
 */

const { MATCH_FOUND, MATCH_QUEUE_UPDATE } = require('../../../shared/constants/events');
const config = require('../config');

const PLAYERS_PER_ROOM = config.game.playersPerRoom;

class Matchmaker {
  constructor() {
    this.queue = []; // [{ socketId, userId, username, deck }]
    this.onMatchFound = null; // 매칭 성사 콜백
  }

  setMatchFoundCallback(cb) {
    this.onMatchFound = cb;
  }

  enqueue(playerData) {
    // 이미 큐에 있는지 확인
    const existing = this.queue.find(p => p.userId === playerData.userId);
    if (existing) return;

    this.queue.push(playerData);
    this._tryMatch();
    return this.queue.length;
  }

  dequeue(userId) {
    this.queue = this.queue.filter(p => p.userId !== userId);
    return this.queue.length;
  }

  _tryMatch() {
    if (this.queue.length >= PLAYERS_PER_ROOM) {
      const matched = this.queue.splice(0, PLAYERS_PER_ROOM);
      if (this.onMatchFound) {
        this.onMatchFound(matched);
      }
    }
  }

  getQueueSize() {
    return this.queue.length;
  }
}

module.exports = new Matchmaker();
