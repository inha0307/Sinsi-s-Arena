import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuthStore } from '../../store';

const s = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)', padding: '2rem' },
  header: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' },
  title: { fontSize: '1.6rem', fontWeight: 'bold', color: '#f5c542' },
  backBtn: { background: 'none', border: '1px solid rgba(255,200,100,0.3)', borderRadius: 6, color: '#c4a265', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem' },
  myRank: { background: 'rgba(245,197,66,0.1)', border: '1px solid rgba(245,197,66,0.3)', borderRadius: 10, padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap' },
  myRankItem: { textAlign: 'center' },
  myRankLabel: { color: '#8b7355', fontSize: '0.75rem' },
  myRankValue: { color: '#f5c542', fontWeight: 'bold', fontSize: '1.2rem' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { color: '#8b7355', fontSize: '0.8rem', padding: '0.5rem', textAlign: 'left', borderBottom: '1px solid rgba(255,200,100,0.1)' },
  tr: (isMe) => ({ background: isMe ? 'rgba(245,197,66,0.08)' : 'transparent', borderBottom: '1px solid rgba(255,255,255,0.04)' }),
  td: { padding: '0.7rem 0.5rem', fontSize: '0.9rem', color: '#e8d5b0' },
};

export default function Ranking() {
  const [rankings, setRankings] = useState([]);
  const [myRanking, setMyRanking] = useState(null);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/ranking').then(({ data }) => setRankings(data)).catch(() => {});
    api.get('/ranking/me').then(({ data }) => setMyRanking(data)).catch(() => {});
  }, []);

  function rankBadge(rank) {
    if (rank === 1) return '🥇';
    if (rank === 2) return '🥈';
    if (rank === 3) return '🥉';
    return rank;
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/lobby')}>← 로비</button>
        <div style={s.title}>🏆 랭킹</div>
      </div>

      {myRanking && (
        <div style={s.myRank}>
          <div style={s.myRankItem}>
            <div style={s.myRankLabel}>내 순위</div>
            <div style={s.myRankValue}>#{myRanking.rank}</div>
          </div>
          <div style={s.myRankItem}>
            <div style={s.myRankLabel}>점수</div>
            <div style={s.myRankValue}>{myRanking.points}</div>
          </div>
          <div style={s.myRankItem}>
            <div style={s.myRankLabel}>승/패</div>
            <div style={s.myRankValue}>{myRanking.wins}W / {myRanking.losses}L</div>
          </div>
          <div style={s.myRankItem}>
            <div style={s.myRankLabel}>승률</div>
            <div style={s.myRankValue}>{myRanking.winRate}%</div>
          </div>
          <div style={s.myRankItem}>
            <div style={s.myRankLabel}>연승</div>
            <div style={s.myRankValue}>{myRanking.winStreak}🔥</div>
          </div>
        </div>
      )}

      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.th}>순위</th>
            <th style={s.th}>닉네임</th>
            <th style={s.th}>점수</th>
            <th style={s.th}>승</th>
            <th style={s.th}>패</th>
            <th style={s.th}>승률</th>
          </tr>
        </thead>
        <tbody>
          {rankings.map(r => (
            <tr key={r.userId} style={s.tr(r.username === user?.username)}>
              <td style={s.td}>{rankBadge(r.rank)}</td>
              <td style={{ ...s.td, fontWeight: r.username === user?.username ? 'bold' : 'normal', color: r.username === user?.username ? '#f5c542' : '#e8d5b0' }}>
                {r.username}
              </td>
              <td style={s.td}>{r.points}</td>
              <td style={{ ...s.td, color: '#66bb6a' }}>{r.wins}</td>
              <td style={{ ...s.td, color: '#ef5350' }}>{r.losses}</td>
              <td style={s.td}>{r.winRate}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
