/**
 * 공격/방어 상호작용 처리
 * 공격 카드는 방어 카드와 먼저 상호작용 후 HP를 깎는다
 */

/**
 * 공격 카드를 대상 플레이어의 필드 카드와 상호작용 처리
 * @param {object} attacker - 공격하는 플레이어
 * @param {object} target - 공격 대상 플레이어
 * @param {object} attackCard - 사용된 공격 카드
 * @returns {{ damageDealt, damageBlocked, damageReflected, effectDescription }}
 */
function resolveAttack(attacker, target, attackCard) {
  let remainingDamage = attackCard.attack || 0;
  let damageBlocked = 0;
  let damageReflected = 0;
  const effects = [];

  // 대상의 방어 카드들과 상호작용
  const defenseCardsToRemove = [];

  for (const defenseCard of target.fieldCards) {
    if (remainingDamage <= 0) break;
    if (defenseCard.type !== 'DEFENSE') continue;

    const effectType = defenseCard.effectType;
    const defenseValue = defenseCard.defense || 0;

    if (effectType === 'NULLIFY') {
      // 공격 완전 무효화
      effects.push(`${defenseCard.nameKo}이(가) 공격을 무효화했습니다!`);
      damageBlocked = remainingDamage;
      remainingDamage = 0;
      defenseCardsToRemove.push(defenseCard.id);
    } else if (effectType === 'REFLECT') {
      // 피해 반사 (effectValue % 반사)
      const reflectPercent = defenseCard.effectValue || 50;
      const reflected = Math.floor(remainingDamage * (reflectPercent / 100));
      damageReflected += reflected;
      const blocked = Math.min(defenseValue, remainingDamage);
      damageBlocked += blocked;
      remainingDamage = Math.max(0, remainingDamage - blocked);
      effects.push(`${defenseCard.nameKo}이(가) ${reflected} 피해를 반사했습니다!`);
      defenseCardsToRemove.push(defenseCard.id);
    } else if (effectType === 'BLOCK') {
      // 피해 감소
      const blocked = Math.min(defenseValue, remainingDamage);
      damageBlocked += blocked;
      remainingDamage -= blocked;
      effects.push(`${defenseCard.nameKo}이(가) ${blocked} 피해를 막았습니다.`);
      if (blocked >= defenseValue) {
        defenseCardsToRemove.push(defenseCard.id);
      }
    }
  }

  // 소모된 방어 카드 제거
  target.fieldCards = target.fieldCards.filter(c => !defenseCardsToRemove.includes(c.id));

  // 남은 피해를 HP에 적용
  const damageDealt = remainingDamage;
  target.hp = Math.max(0, target.hp - damageDealt);

  // 반사 피해 공격자에게 적용
  if (damageReflected > 0) {
    attacker.hp = Math.max(0, attacker.hp - damageReflected);
  }

  return {
    damageDealt,
    damageBlocked,
    damageReflected,
    effectDescription: effects.join(' / ') || `${attackCard.nameKo}이(가) ${damageDealt} 피해를 입혔습니다.`,
  };
}

/**
 * 특수 카드 효과 처리
 */
function resolveSpecial(caster, targetPlayer, allPlayers, specialCard) {
  const result = {
    effectType: specialCard.effectType,
    description: '',
    hpHealed: 0,
    damageDealt: 0,
  };

  switch (specialCard.effectType) {
    case 'HEAL': {
      const healAmount = specialCard.effectValue || 20;
      const before = caster.hp;
      caster.hp = Math.min(100, caster.hp + healAmount);
      result.hpHealed = caster.hp - before;
      result.description = `${specialCard.nameKo}: ${caster.username}이(가) ${result.hpHealed} HP를 회복했습니다.`;
      break;
    }
    case 'CURSE': {
      const curseDmg = specialCard.effectValue || 15;
      if (targetPlayer) {
        targetPlayer.hp = Math.max(0, targetPlayer.hp - curseDmg);
        result.damageDealt = curseDmg;
        result.description = `${specialCard.nameKo}: ${targetPlayer.username}에게 저주를 걸어 ${curseDmg} 피해를 입혔습니다.`;
      }
      break;
    }
    case 'STEAL_DEFENSE': {
      if (targetPlayer && targetPlayer.fieldCards.length > 0) {
        const stolen = targetPlayer.fieldCards.pop();
        caster.fieldCards.push(stolen);
        result.description = `${specialCard.nameKo}: ${targetPlayer.username}의 방어 카드 '${stolen.nameKo}'를 탈취했습니다!`;
      } else {
        result.description = `${specialCard.nameKo}: 탈취할 방어 카드가 없습니다.`;
      }
      break;
    }
    case 'DRAW': {
      const drawCount = specialCard.effectValue || 2;
      const drawn = [];
      for (let i = 0; i < drawCount; i++) {
        if (caster.deck.length === 0) break;
        drawn.push(caster.deck.shift());
      }
      caster.hand.push(...drawn);
      result.description = `${specialCard.nameKo}: ${drawn.length}장을 드로우했습니다.`;
      result.drawnCards = drawn;
      break;
    }
    case 'DAMAGE_ALL': {
      const dmg = specialCard.effectValue || 10;
      const damaged = [];
      for (const p of allPlayers) {
        if (p.userId !== caster.userId && !p.isEliminated) {
          p.hp = Math.max(0, p.hp - dmg);
          damaged.push(p.username);
        }
      }
      result.damageDealt = dmg;
      result.description = `${specialCard.nameKo}: 모든 적에게 ${dmg} 피해! (${damaged.join(', ')})`;
      break;
    }
    default:
      result.description = `${specialCard.nameKo} 효과를 사용했습니다.`;
  }

  return result;
}

module.exports = { resolveAttack, resolveSpecial };
