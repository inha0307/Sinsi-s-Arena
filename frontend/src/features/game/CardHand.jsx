import Card from './Card';

export default function CardHand({ hand, selectedCardId, onSelectCard, isMyTurn }) {
  return (
    <div style={{
      background: 'rgba(0,0,0,0.4)',
      borderTop: '1px solid rgba(255,200,100,0.15)',
      padding: '1rem 1.5rem',
    }}>
      <div style={{ color: '#8b7355', fontSize: '0.8rem', marginBottom: '0.7rem' }}>
        내 패 ({hand.length}장){isMyTurn && <span style={{ color: '#f5c542', marginLeft: '0.5rem' }}>— 카드를 선택하세요</span>}
      </div>
      <div style={{
        display: 'flex',
        gap: '0.6rem',
        overflowX: 'auto',
        paddingBottom: '0.5rem',
      }}>
        {hand.map((card, idx) => (
          <Card
            key={`${card.id}-${idx}`}
            card={card}
            selected={selectedCardId === card.id}
            disabled={!isMyTurn}
            onClick={() => isMyTurn && onSelectCard(card)}
          />
        ))}
        {hand.length === 0 && (
          <div style={{ color: '#6b5a3e', fontSize: '0.85rem', padding: '1rem' }}>패가 비었습니다.</div>
        )}
      </div>
    </div>
  );
}
