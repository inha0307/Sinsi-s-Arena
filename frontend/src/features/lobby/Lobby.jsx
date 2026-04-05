import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useGameStore } from '../../store';
import { connectSocket, disconnectSocket } from '../../utils/socket';
import api from '../../utils/api';

const MATCH_FIND = 'match:find';
const MATCH_CANCEL = 'match:cancel';
const MATCH_FOUND = 'match:found';
const MATCH_QUEUE_UPDATE = 'match:queue_update';
const GAME_START = 'game:start';

const s = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)', padding: '2rem' },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' },
  title: { fontSize: '1.6rem', fontWeight: 'bold', color: '#f5c542' },
  userInfo: { color: '#c4a265', fontSize: '0.9rem' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,200,100,0.2)', borderRadius: 12, padding: '1.5rem' },
  cardTitle: { color: '#f5c542', fontWeight: 'bold', marginBottom: '1rem', fontSize: '1.1rem' },
  btn: (active) => ({
    width: '100%', padding: '0.85rem',
    background: active ? 'linear-gradient(135deg, #8b0000, #cc2200)' : 'linear-gradient(135deg, #c8960c, #f5c542)',
    border: 'none', borderRadius: 8, color: active ? '#fff' : '#0a0a0f',
    fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer', marginTop: '0.5rem',
  }),
  queueInfo: { color: '#e8d5b0', textAlign: 'center', padding: '1rem', fontSize: '0.9rem' },
  logoutBtn: { background: 'none', border: '1px solid rgba(255,100,100,0.4)', borderRadius: 6, color: '#ff8888', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem' },
  navBtn: { background: 'none', border: '1px solid rgba(255,200,100,0.3)', borderRadius: 6, color: '#c4a265', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem', marginLeft: '0.5rem' },
};

export default function Lobby() {
  const { user, logout } = useAuthStore();
  const { matchStatus, setMatchStatus, setGameStarted } = useGameStore();
  const [queueSize, setQueueSize] = useState(0);
  const [myCards, setMyCards] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/auth/me').then(({ data }) => {
      useAuthStore.setState({ user: data });
    }).catch(() => {});

    api.get('/cards/my').then(({ data }) => setMyCards(data)).catch(() => {});

    const socket = connectSocket();

    socket.on(MATCH_QUEUE_UPDATE, ({ queueSize }) => setQueueSize(queueSize));

    socket.on(MATCH_FOUND, ({ gameId }) => {
      setMatchStatus('found');
    });

    socket.on(GAME_START, (privateState) => {
      setGameStarted(privateState.gameId, privateState);
      navigate('/game');
    });

    return () => {
      socket.off(MATCH_QUEUE_UPDATE);
      socket.off(MATCH_FOUND);
      socket.off(GAME_START);
    };
  }, []);

  function handleMatchFind() {
    const socket = connectSocket();
    socket.emit(MATCH_FIND);
    setMatchStatus('searching');
  }

  function handleMatchCancel() {
    const socket = connectSocket();
    socket.emit(MATCH_CANCEL);
    setMatchStatus('idle');
  }

  function handleLogout() {
    disconnectSocket();
    logout();
    navigate('/login');
  }

  const isSearching = matchStatus === 'searching';

  return (
    <div style={s.page}>
      <div style={s.header}>
        <div style={s.title}>⚡ 신시의 판</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span style={s.userInfo}>
            {user?.username} · <span style={{ color: '#f5c542' }}>🪙 {user?.coins?.toLocaleString() || 0}</span>
          </span>
          <button style={s.navBtn} onClick={() => navigate('/ranking')}>랭킹</button>
          <button style={s.navBtn} onClick={() => navigate('/marketplace')}>거래소</button>
          <button style={s.logoutBtn} onClick={handleLogout}>로그아웃</button>
        </div>
      </div>

      <div style={s.grid}>
        {/* 매칭 카드 */}
        <div style={s.card}>
          <div style={s.cardTitle}>🎮 4인 랭킹 매칭</div>
          <p style={{ color: '#8b7355', fontSize: '0.85rem', marginBottom: '1rem' }}>
            무제한 코스트 · 업보(Karma) 시스템 · 4인 FFA
          </p>
          {isSearching ? (
            <div style={s.queueInfo}>
              ⏳ 매칭 찾는 중... (현재 {queueSize}명 대기)
            </div>
          ) : null}
          <button
            style={s.btn(isSearching)}
            onClick={isSearching ? handleMatchCancel : handleMatchFind}
          >
            {isSearching ? '🔴 매칭 취소' : '⚔️ 매칭 시작'}
          </button>
        </div>

        {/* 내 덱 */}
        <div style={s.card}>
          <div style={s.cardTitle}>🃏 내 카드 ({myCards.length}장)</div>
          <div style={{ maxHeight: 180, overflowY: 'auto' }}>
            {myCards.length === 0 ? (
              <p style={{ color: '#6b5a3e', fontSize: '0.85rem' }}>보유 카드 없음 · 상점에서 카드팩 구매</p>
            ) : (
              myCards.slice(0, 8).map(c => (
                <div key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.3rem 0', borderBottom: '1px solid rgba(255,200,100,0.1)', fontSize: '0.85rem' }}>
                  <span>{c.nameKo}</span>
                  <span style={{ color: rarityColor(c.rarity) }}>{c.rarity}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 게임 안내 */}
        <div style={s.card}>
          <div style={s.cardTitle}>📖 게임 규칙</div>
          <ul style={{ color: '#8b7355', fontSize: '0.82rem', lineHeight: 1.8, paddingLeft: '1rem' }}>
            <li>시작 HP: <span style={{ color: '#f5c542' }}>100</span></li>
            <li>시작 패: <span style={{ color: '#f5c542' }}>5장</span>, 매 턴 드로우: <span style={{ color: '#f5c542' }}>2장</span></li>
            <li>코스트 <span style={{ color: '#f5c542' }}>무제한</span> — 패를 모두 사용 가능</li>
            <li>업보(Karma): 매 턴 1명 공격 불가</li>
            <li>마지막 생존자 혹은 덱 소진 시 최고 HP 승리</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function rarityColor(rarity) {
  return { COMMON: '#aaa', RARE: '#4fc3f7', EPIC: '#ce93d8', LEGENDARY: '#ffb300' }[rarity] || '#aaa';
}
