/**
 * AI/봇 로직
 * 플레이어가 부족할 때 빈 자리를 채우는 간단한 AI
 */

const engine = require('./engine');

const BOT_DELAY_MS = 1500; // 봇 행동 딜레이 (자연스러운 느낌)

class BotLogic {
  /**
   * 봇의 턴 실행
   * @param {GameState} gameState
   * @param {number} botUserId
   * @param {Function} onAction - (actionResult) => void
   */
  async executeTurn(gameState, botUserId, onAction) {
    await this._delay(BOT_DELAY_MS);

    const bot = gameState.getPlayer(botUserId);
    if (!bot || bot.isEliminated) return;

    const activePlayers = gameState.players.filter(
      p => !p.isEliminated && p.userId !== botUserId
    );

    if (activePlayers.length === 0) return;

    // 전략: 1. 방어 카드 먼저 장착, 2. 가장 HP가 낮은 상대 공격, 3. 특수 카드 사용
    const hand = [...bot.hand];

    // 방어 카드 먼저 사용
    for (const card of hand.filter(c => c.type === 'DEFENSE')) {
      const result = engine.playCard(gameState, botUserId, card.id, null);
      if (result.success) {
        await onAction(result);
        await this._delay(800);
      }
    }

    // 힐 특수 카드 사용 (HP < 50일 때)
    if (bot.hp < 50) {
      const healCard = bot.hand.find(c => c.type === 'SPECIAL' && c.effectType === 'HEAL');
      if (healCard) {
        const result = engine.playCard(gameState, botUserId, healCard.id, null);
        if (result.success) {
          await onAction(result);
          await this._delay(800);
        }
      }
    }

    // 공격 카드 사용 (업보 대상 제외, 가장 HP 낮은 상대 공격)
    const attackCards = bot.hand.filter(c => c.type === 'ATTACK');
    if (attackCards.length > 0) {
      const validTargets = activePlayers.filter(
        p => p.userId !== gameState.karmaTargetUserId
      );

      if (validTargets.length > 0) {
        // 가장 HP 낮은 상대 우선 공격
        const target = validTargets.reduce((min, p) => (p.hp < min.hp ? p : min), validTargets[0]);
        const strongest = attackCards.reduce((max, c) => ((c.attack || 0) > (max.attack || 0) ? c : max), attackCards[0]);

        const result = engine.playCard(gameState, botUserId, strongest.id, target.userId);
        if (result.success) {
          await onAction(result);
          await this._delay(800);
        }
      }
    }

    // 기타 특수 카드 사용
    const specialCards = bot.hand.filter(c => c.type === 'SPECIAL' && c.effectType !== 'HEAL');
    for (const card of specialCards) {
      const needsTarget = ['CURSE', 'STEAL_DEFENSE'].includes(card.effectType);
      let targetId = null;

      if (needsTarget) {
        const validTargets = activePlayers.filter(p => p.userId !== gameState.karmaTargetUserId);
        if (validTargets.length > 0) {
          targetId = validTargets[0].userId;
        } else {
          continue;
        }
      }

      const result = engine.playCard(gameState, botUserId, card.id, targetId);
      if (result.success) {
        await onAction(result);
        await this._delay(800);
      }
    }
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new BotLogic();
