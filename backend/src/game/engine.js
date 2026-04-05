/**
 * 게임 엔진 - 카드 플레이 처리 (서버 권위)
 * 모든 게임 로직의 진입점
 */

const { resolveAttack, resolveSpecial } = require('./damageCalc');

class GameEngine {
  /**
   * 카드 플레이 유효성 검증 및 처리
   * @param {GameState} gameState
   * @param {number} actingUserId - 카드를 사용하는 플레이어
   * @param {number} cardId - 사용할 카드 ID
   * @param {number|null} targetUserId - 대상 플레이어 (공격/특수 카드)
   * @returns {{ success, result, error }}
   */
  playCard(gameState, actingUserId, cardId, targetUserId = null) {
    // 1. 현재 턴 플레이어 검증
    const currentPlayer = gameState.getCurrentPlayer();
    if (currentPlayer.userId !== actingUserId) {
      return { success: false, error: '지금은 당신의 턴이 아닙니다.' };
    }

    // 2. 플레이어 상태 검증
    const actor = gameState.getPlayer(actingUserId);
    if (actor.isEliminated) {
      return { success: false, error: '탈락한 플레이어는 카드를 사용할 수 없습니다.' };
    }

    // 3. 패에 해당 카드 있는지 확인
    const cardIndex = actor.hand.findIndex(c => c.id === cardId);
    if (cardIndex === -1) {
      return { success: false, error: '패에 해당 카드가 없습니다.' };
    }

    const card = actor.hand[cardIndex];

    // 4. 카드 타입별 처리
    let result;
    try {
      if (card.type === 'ATTACK') {
        result = this._processAttack(gameState, actor, card, targetUserId);
      } else if (card.type === 'DEFENSE') {
        result = this._processDefense(actor, card);
      } else if (card.type === 'SPECIAL') {
        result = this._processSpecial(gameState, actor, card, targetUserId);
      } else {
        return { success: false, error: '알 수 없는 카드 타입입니다.' };
      }
    } catch (err) {
      return { success: false, error: err.message };
    }

    // 5. 패에서 카드 제거
    actor.hand.splice(cardIndex, 1);

    // 6. 사망 처리
    const eliminated = this._checkEliminations(gameState);

    return {
      success: true,
      result: {
        ...result,
        cardPlayed: card,
        actingUserId,
        targetUserId,
      },
      eliminated,
    };
  }

  _processAttack(gameState, actor, card, targetUserId) {
    if (!targetUserId) {
      throw new Error('공격 대상을 선택해야 합니다.');
    }

    const target = gameState.getPlayer(targetUserId);
    if (!target) throw new Error('대상 플레이어를 찾을 수 없습니다.');
    if (target.isEliminated) throw new Error('이미 탈락한 플레이어를 공격할 수 없습니다.');

    // 업보(Karma) 검증
    if (gameState.karmaTargetUserId === targetUserId) {
      throw new Error('업보(Karma)로 인해 이번 턴에는 이 플레이어를 공격할 수 없습니다.');
    }

    const attackResult = resolveAttack(actor, target, card);

    return {
      type: 'ATTACK',
      ...attackResult,
      description: attackResult.effectDescription,
    };
  }

  _processDefense(actor, card) {
    // 방어 카드는 자신의 필드에 장착
    actor.fieldCards.push(card);

    return {
      type: 'DEFENSE',
      description: `${card.nameKo}을(를) 필드에 장착했습니다. (방어력: ${card.defense})`,
    };
  }

  _processSpecial(gameState, actor, card, targetUserId) {
    let targetPlayer = null;
    if (targetUserId) {
      targetPlayer = gameState.getPlayer(targetUserId);
      if (!targetPlayer) throw new Error('대상 플레이어를 찾을 수 없습니다.');
    }

    const allPlayers = gameState.players;
    const specialResult = resolveSpecial(actor, targetPlayer, allPlayers, card);

    return {
      type: 'SPECIAL',
      ...specialResult,
    };
  }

  _checkEliminations(gameState) {
    const eliminated = [];
    for (const player of gameState.players) {
      if (!player.isEliminated && player.hp <= 0) {
        const gameOverData = gameState.eliminatePlayer(player.userId);
        eliminated.push({ userId: player.userId, username: player.username, gameOver: gameOverData });
      }
    }
    return eliminated;
  }
}

module.exports = new GameEngine();
