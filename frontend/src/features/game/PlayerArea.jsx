import Card from './Card';

export default function PlayerArea({ player, isMe, isCurrentTurn, isKarmaTarget, onSelect, isSelectable }) {
  const hpPercent = Math.max(0, (player.hp / 100) * 100);
  const hpColor = hpPercent > 60 ? '#66bb6a' : hpPercent > 30 ? '#ffb300' : '#ef5350';

  return (
    <div style={{
      background: isMe
        ? 'rgba(245,197,66,0.06)'
        : 'rgba(255,255,255,0.04)',
      border: `1px solid ${
        isCurrentTurn ? '#f5c542' :
        isKarmaTarget ? '#ff6b35' :
        'rgba(255,255,255,0.1)'
      }`,
      borderRadius: 12,
      padding: '0.8rem 1rem',
      position: 'relative',
      cursor: isSelectable ? 'pointer' : 'default',
      transition: 'border-color 0.2s',
    }}
    onClick={isSelectable && !isKarmaTarget ? onSelect : undefined}
    >
      {/* 탈락 오버레이 */}
      {player.isEliminated && (
        <div style={{
          position: 'absolute', inset: 0, borderRadius: 12,
          background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.2rem', fontWeight: 'bold', color: '#ef5350', zIndex: 5,
        }}>
          ☠️ 탈락
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontWeight: 'bold', color: isMe ? '#f5c542' : '#e8d5b0' }}>
            {player.username}
          </span>
          {isMe && <span style={{ fontSize: 11, color: '#8b7355' }}>(나)</span>}
          {isCurrentTurn && <span style={{ fontSize: 10, background: '#f5c542', color: '#0a0a0f', borderRadius: 4, padding: '1px 5px', fontWeight: 'bold' }}>턴</span>}
          {isKarmaTarget && <span style={{ fontSize: 10, background: '#ff6b35', color: '#fff', borderRadius: 4, padding: '1px 5px', fontWeight: 'bold' }}>업보</span>}
        </div>
        <span style={{ color: '#8b7355', fontSize: '0.8rem' }}>패 {player.handSize}장</span>
      </div>

      {/* HP 바 */}
      <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 4, height: 10, marginBottom: '0.5rem', overflow: 'hidden' }}>
        <div style={{ width: `${hpPercent}%`, height: '100%', background: hpColor, transition: 'width 0.4s, background 0.4s', borderRadius: 4 }} />
      </div>
      <div style={{ fontSize: '0.85rem', color: hpColor, fontWeight: 'bold' }}>
        ❤️ {player.hp} / 100
      </div>

      {/* 필드 카드 */}
      {player.fieldCards?.length > 0 && (
        <div style={{ marginTop: '0.5rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {player.fieldCards.map((c, i) => (
            <Card key={i} card={c} size="small" disabled />
          ))}
        </div>
      )}

      {/* 공격 불가 표시 */}
      {isKarmaTarget && !player.isEliminated && (
        <div style={{ position: 'absolute', top: 8, right: 8, fontSize: 18 }}>🔮</div>
      )}
    </div>
  );
}
