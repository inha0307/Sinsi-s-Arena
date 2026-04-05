export default function KarmaIndicator({ karmaTargetUsername, turnNumber }) {
  if (!karmaTargetUsername) return null;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      background: 'rgba(255,107,53,0.12)',
      border: '1px solid rgba(255,107,53,0.35)',
      borderRadius: 8,
      padding: '0.4rem 0.8rem',
      fontSize: '0.85rem',
    }}>
      <span style={{ fontSize: 16 }}>🔮</span>
      <span style={{ color: '#ff9055' }}>
        <strong>업보(Karma)</strong>: 이번 턴 <strong style={{ color: '#ffcb8f' }}>{karmaTargetUsername}</strong>을(를) 공격할 수 없습니다.
      </span>
    </div>
  );
}
