const TYPE_COLOR = { ATTACK: '#c62828', DEFENSE: '#1565c0', SPECIAL: '#6a1b9a' };
const TYPE_LABEL = { ATTACK: '공격', DEFENSE: '방어', SPECIAL: '특수' };
const RARITY_COLOR = { COMMON: '#aaa', RARE: '#4fc3f7', EPIC: '#ce93d8', LEGENDARY: '#ffb300' };

export default function Card({ card, onClick, selected, disabled, size = 'normal' }) {
  const isSmall = size === 'small';

  const style = {
    width: isSmall ? 80 : 110,
    height: isSmall ? 110 : 155,
    background: `linear-gradient(145deg, rgba(${typeRgb(card.type)},0.18), rgba(0,0,0,0.6))`,
    border: `2px solid ${selected ? '#f5c542' : disabled ? 'rgba(255,255,255,0.1)' : `rgba(${typeRgb(card.type)},0.7)`}`,
    borderRadius: 10,
    padding: isSmall ? '0.4rem' : '0.6rem',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transform: selected ? 'translateY(-8px)' : 'none',
    transition: 'transform 0.15s, border-color 0.15s',
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    flexShrink: 0,
    position: 'relative',
    boxShadow: selected ? `0 0 16px rgba(${typeRgb(card.type)},0.5)` : 'none',
  };

  return (
    <div style={style} onClick={!disabled ? onClick : undefined}>
      {/* 희귀도 인디케이터 */}
      <div style={{ position: 'absolute', top: 4, right: 6, width: 8, height: 8, borderRadius: '50%', background: RARITY_COLOR[card.rarity] }} />

      {/* 타입 뱃지 */}
      <div style={{ fontSize: isSmall ? 9 : 10, padding: '1px 5px', borderRadius: 4, background: TYPE_COLOR[card.type], color: '#fff', alignSelf: 'flex-start', fontWeight: 'bold' }}>
        {TYPE_LABEL[card.type]}
      </div>

      {/* 카드명 */}
      <div style={{ color: '#e8d5b0', fontSize: isSmall ? 10 : 12, fontWeight: 'bold', lineHeight: 1.3, flex: 1 }}>
        {card.nameKo}
      </div>

      {/* 스탯 */}
      <div style={{ fontSize: isSmall ? 10 : 12, color: '#c4a265' }}>
        {card.type === 'ATTACK' && card.attack != null && <span>⚔️ {card.attack}</span>}
        {card.type === 'DEFENSE' && card.defense != null && <span>🛡 {card.defense}</span>}
        {card.type === 'SPECIAL' && card.effectValue != null && <span>✨ {card.effectValue}</span>}
      </div>

      {/* 효과 설명 (normal 크기만) */}
      {!isSmall && card.effect && (
        <div style={{ fontSize: 9, color: '#7a6548', lineHeight: 1.3, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 3 }}>
          {card.effect.length > 50 ? card.effect.slice(0, 50) + '…' : card.effect}
        </div>
      )}
    </div>
  );
}

function typeRgb(type) {
  return { ATTACK: '198,40,40', DEFENSE: '21,101,192', SPECIAL: '106,27,154' }[type] || '100,100,100';
}
