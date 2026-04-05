/**
 * AI/봇 로직
 * 플레이어가 부족할 때 빈 자리를 채우는 간단한 AI
 */

const { randomUUID } = require('crypto');
const engine = require('./engine');

const BOT_DELAY_MS = 1500; // 봇 행동 딜레이 (자연스러운 느낌)

// 봇 덱 템플릿 (음수 ID로 DB 카드와 구분)
const BOT_DECK_TEMPLATE = [
  // ATTACK (12장)
  { id: -101, nameKo: '도깨비 방망이', name: 'Dokkaebi Club', type: 'ATTACK', attack: 25, rarity: 'COMMON', season: 1 },
  { id: -102, nameKo: '구미호 불꽃', name: 'Gumiho Flame', type: 'ATTACK', attack: 30, rarity: 'COMMON', season: 1 },
  { id: -103, nameKo: '이무기 돌진', name: 'Imugi Charge', type: 'ATTACK', attack: 20, rarity: 'COMMON', season: 1 },
  { id: -104, nameKo: '삼지창 찌르기', name: 'Trident Stab', type: 'ATTACK', attack: 35, rarity: 'RARE', season: 1 },
  { id: -105, nameKo: '호랑이 발톱', name: 'Tiger Claw', type: 'ATTACK', attack: 28, rarity: 'COMMON', season: 1 },
  { id: -106, nameKo: '뇌전 강타', name: 'Thunder Strike', type: 'ATTACK', attack: 40, rarity: 'RARE', season: 1 },
  { id: -107, nameKo: '도깨비 방망이', name: 'Dokkaebi Club', type: 'ATTACK', attack: 25, rarity: 'COMMON', season: 1 },
  { id: -108, nameKo: '구미호 불꽃', name: 'Gumiho Flame', type: 'ATTACK', attack: 30, rarity: 'COMMON', season: 1 },
  { id: -109, nameKo: '이무기 돌진', name: 'Imugi Charge', type: 'ATTACK', attack: 20, rarity: 'COMMON', season: 1 },
  { id: -110, nameKo: '삼지창 찌르기', name: 'Trident Stab', type: 'ATTACK', attack: 35, rarity: 'RARE', season: 1 },
  { id: -111, nameKo: '호랑이 발톱', name: 'Tiger Claw', type: 'ATTACK', attack: 28, rarity: 'COMMON', season: 1 },
  { id: -112, nameKo: '뇌전 강타', name: 'Thunder Strike', type: 'ATTACK', attack: 40, rarity: 'RARE', season: 1 },
  // DEFENSE (10장)
  { id: -201, nameKo: '산신 방패', name: 'Mountain God Shield', type: 'DEFENSE', defense: 20, effectType: 'BLOCK', rarity: 'COMMON', season: 1 },
  { id: -202, nameKo: '거울 방패', name: 'Mirror Shield', type: 'DEFENSE', defense: 15, effectType: 'REFLECT', effectValue: 30, rarity: 'RARE', season: 1 },
  { id: -203, nameKo: '청룡 인장', name: 'Blue Dragon Seal', type: 'DEFENSE', defense: 0, effectType: 'NULLIFY', rarity: 'EPIC', season: 1 },
  { id: -204, nameKo: '백호 갑주', name: 'White Tiger Armor', type: 'DEFENSE', defense: 25, effectType: 'BLOCK', rarity: 'RARE', season: 1 },
  { id: -205, nameKo: '산신 방패', name: 'Mountain God Shield', type: 'DEFENSE', defense: 20, effectType: 'BLOCK', rarity: 'COMMON', season: 1 },
  { id: -206, nameKo: '거울 방패', name: 'Mirror Shield', type: 'DEFENSE', defense: 15, effectType: 'REFLECT', effectValue: 30, rarity: 'RARE', season: 1 },
  { id: -207, nameKo: '청룡 인장', name: 'Blue Dragon Seal', type: 'DEFENSE', defense: 0, effectType: 'NULLIFY', rarity: 'EPIC', season: 1 },
  { id: -208, nameKo: '백호 갑주', name: 'White Tiger Armor', type: 'DEFENSE', defense: 25, effectType: 'BLOCK', rarity: 'RARE', season: 1 },
  { id: -209, nameKo: '산신 방패', name: 'Mountain God Shield', type: 'DEFENSE', defense: 20, effectType: 'BLOCK', rarity: 'COMMON', season: 1 },
  { id: -210, nameKo: '백호 갑주', name: 'White Tiger Armor', type: 'DEFENSE', defense: 25, effectType: 'BLOCK', rarity: 'RARE', season: 1 },
  // SPECIAL (8장)
  { id: -301, nameKo: '봉황의 회복', name: 'Phoenix Recovery', type: 'SPECIAL', effectType: 'HEAL', effectValue: 25, rarity: 'RARE', season: 1 },
  { id: -302, nameKo: '저승사자 저주', name: "Grim Reaper's Curse", type: 'SPECIAL', effectType: 'CURSE', effectValue: 20, rarity: 'RARE', season: 1 },
  { id: -303, nameKo: '천둥벼락', name: 'Thunder Bolt', type: 'SPECIAL', effectType: 'DAMAGE_ALL', effectValue: 10, rarity: 'EPIC', season: 1 },
  { id: -304, nameKo: '패 보충', name: 'Card Draw', type: 'SPECIAL', effectType: 'DRAW', effectValue: 2, rarity: 'COMMON', season: 1 },
  { id: -305, nameKo: '봉황의 회복', name: 'Phoenix Recovery', type: 'SPECIAL', effectType: 'HEAL', effectValue: 25, rarity: 'RARE', season: 1 },
  { id: -306, nameKo: '저승사자 저주', name: "Grim Reaper's Curse", type: 'SPECIAL', effectType: 'CURSE', effectValue: 20, rarity: 'RARE', season: 1 },
  { id: -307, nameKo: '천둥벼락', name: 'Thunder Bolt', type: 'SPECIAL', effectType: 'DAMAGE_ALL', effectValue: 10, rarity: 'EPIC', season: 1 },
  { id: -308, nameKo: '패 보충', name: 'Card Draw', type: 'SPECIAL', effectType: 'DRAW', effectValue: 2, rarity: 'COMMON', season: 1 },
];

const BOT_NAMES = ['AI 도깨비', 'AI 구미호', 'AI 이무기', 'AI 봉황'];

class BotLogic {
  /**
   * 봇 플레이어 객체 배열 생성
   * @param {number} count - 생성할 봇 수
   * @returns {Array<{ userId: string, username: string, socketId: null, deck: CardData[], isBot: true }>}
   */
  createBots(count) {
    return Array.from({ length: count }, (_, i) => ({
      userId: `bot-${randomUUID()}`,
      username: BOT_NAMES[i % BOT_NAMES.length],
      socketId: null,
      isBot: true,
      deck: this._createBotDeck(),
    }));
  }

  _createBotDeck() {
    // 각 카드에 고유 숫자 ID 부여 (음수 랜덤값으로 DB 카드와 충돌 방지)
    const deck = BOT_DECK_TEMPLATE.map(card => ({
      ...card,
      id: -(Math.floor(Math.random() * 1e12) + 1),
    }));
    return deck.sort(() => Math.random() - 0.5);
  }

  /**
   * 봇의 턴 실행
   * @param {GameState} gameState
   * @param {string} botUserId
   * @param {Function} onAction - async (actionResult) => void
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
        if (gameState.status === 'finished') return;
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
          if (gameState.status === 'finished') return;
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
        const target = validTargets.reduce((min, p) => (p.hp < min.hp ? p : min), validTargets[0]);
        const strongest = attackCards.reduce((max, c) => ((c.attack || 0) > (max.attack || 0) ? c : max), attackCards[0]);

        const result = engine.playCard(gameState, botUserId, strongest.id, target.userId);
        if (result.success) {
          await onAction(result);
          await this._delay(800);
          if (gameState.status === 'finished') return;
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
        if (gameState.status === 'finished') return;
      }
    }
  }

  _delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

module.exports = new BotLogic();
