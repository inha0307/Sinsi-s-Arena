import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuthStore } from '../../store';

const RARITY_COLOR = { COMMON: '#aaa', RARE: '#4fc3f7', EPIC: '#ce93d8', LEGENDARY: '#ffb300' };

const s = {
  page: { minHeight: '100vh', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)', padding: '2rem' },
  header: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' },
  title: { fontSize: '1.6rem', fontWeight: 'bold', color: '#f5c542' },
  backBtn: { background: 'none', border: '1px solid rgba(255,200,100,0.3)', borderRadius: 6, color: '#c4a265', padding: '0.4rem 0.8rem', cursor: 'pointer', fontSize: '0.85rem' },
  tabs: { display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' },
  tab: (active) => ({ padding: '0.5rem 1.2rem', borderRadius: 8, border: `1px solid ${active ? '#f5c542' : 'rgba(255,200,100,0.2)'}`, background: active ? 'rgba(245,197,66,0.1)' : 'transparent', color: active ? '#f5c542' : '#8b7355', cursor: 'pointer', fontSize: '0.9rem' }),
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,200,100,0.15)', borderRadius: 10, padding: '1rem' },
  cardName: { fontWeight: 'bold', marginBottom: '0.3rem' },
  cardMeta: { color: '#8b7355', fontSize: '0.8rem', marginBottom: '0.5rem' },
  price: { color: '#f5c542', fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.7rem' },
  buyBtn: { width: '100%', padding: '0.5rem', background: 'linear-gradient(135deg, #c8960c, #f5c542)', border: 'none', borderRadius: 6, color: '#0a0a0f', fontWeight: 'bold', cursor: 'pointer', fontSize: '0.85rem' },
  sellForm: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,200,100,0.2)', borderRadius: 10, padding: '1.5rem', marginBottom: '1.5rem' },
  input: { padding: '0.6rem 0.8rem', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,200,100,0.25)', borderRadius: 6, color: '#e8d5b0', outline: 'none', marginRight: '0.5rem' },
  submitBtn: { padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, #c8960c, #f5c542)', border: 'none', borderRadius: 6, color: '#0a0a0f', fontWeight: 'bold', cursor: 'pointer' },
  msg: (ok) => ({ color: ok ? '#66bb6a' : '#ef5350', fontSize: '0.85rem', marginTop: '0.5rem' }),
};

export default function Marketplace() {
  const [tab, setTab] = useState('buy');
  const [listings, setListings] = useState([]);
  const [myCards, setMyCards] = useState([]);
  const [sellCardId, setSellCardId] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [message, setMessage] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { user, updateCoins } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    loadListings();
    if (tab === 'sell') api.get('/cards/my').then(({ data }) => setMyCards(data)).catch(() => {});
  }, [tab, page]);

  async function loadListings() {
    try {
      const { data } = await api.get(`/marketplace?page=${page}`);
      setListings(data.listings);
      setTotalPages(data.totalPages);
    } catch {}
  }

  async function handleBuy(listingId) {
    try {
      await api.post(`/marketplace/${listingId}/buy`);
      setMessage({ ok: true, text: '구매 완료!' });
      loadListings();
      const { data } = await api.get('/auth/me');
      updateCoins(data.coins);
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.error || '구매 실패' });
    }
  }

  async function handleSell(e) {
    e.preventDefault();
    try {
      await api.post('/marketplace', { cardId: parseInt(sellCardId), price: parseInt(sellPrice) });
      setMessage({ ok: true, text: '판매 등록 완료!' });
      setSellCardId(''); setSellPrice('');
      api.get('/cards/my').then(({ data }) => setMyCards(data));
    } catch (err) {
      setMessage({ ok: false, text: err.response?.data?.error || '등록 실패' });
    }
  }

  return (
    <div style={s.page}>
      <div style={s.header}>
        <button style={s.backBtn} onClick={() => navigate('/lobby')}>← 로비</button>
        <div style={s.title}>🏪 카드 거래소</div>
        <span style={{ marginLeft: 'auto', color: '#f5c542', fontSize: '0.9rem' }}>🪙 {user?.coins?.toLocaleString()}</span>
      </div>

      <div style={s.tabs}>
        <button style={s.tab(tab === 'buy')} onClick={() => setTab('buy')}>구매</button>
        <button style={s.tab(tab === 'sell')} onClick={() => setTab('sell')}>판매 등록</button>
      </div>

      {message && <div style={s.msg(message.ok)}>{message.text}</div>}

      {tab === 'sell' && (
        <div style={s.sellForm}>
          <form onSubmit={handleSell} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select style={s.input} value={sellCardId} onChange={e => setSellCardId(e.target.value)} required>
              <option value="">카드 선택</option>
              {myCards.map(c => (
                <option key={c.id} value={c.id}>{c.nameKo} ({c.rarity}) ×{c.quantity}</option>
              ))}
            </select>
            <input style={{ ...s.input, width: 140 }} type="number" min={1} max={9999999} value={sellPrice} onChange={e => setSellPrice(e.target.value)} placeholder="판매 가격 (코인)" required />
            <button style={s.submitBtn} type="submit">등록</button>
          </form>
          <p style={{ color: '#6b5a3e', fontSize: '0.75rem', marginTop: '0.5rem' }}>수수료 5% 공제 후 정산됩니다.</p>
        </div>
      )}

      {tab === 'buy' && (
        <>
          <div style={s.grid}>
            {listings.map(l => (
              <div key={l.id} style={s.card}>
                <div style={{ ...s.cardName, color: RARITY_COLOR[l.card.rarity] }}>{l.card.nameKo}</div>
                <div style={s.cardMeta}>{l.card.type} · {l.card.rarity} · 판매자: {l.seller.username}</div>
                <div style={s.price}>🪙 {l.price.toLocaleString()}</div>
                {l.seller.id !== user?.id && (
                  <button style={s.buyBtn} onClick={() => handleBuy(l.id)}>구매</button>
                )}
              </div>
            ))}
            {listings.length === 0 && (
              <p style={{ color: '#6b5a3e', gridColumn: '1/-1', textAlign: 'center', padding: '2rem' }}>등록된 거래가 없습니다.</p>
            )}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.5rem' }}>
            {Array.from({ length: totalPages }, (_, i) => (
              <button key={i} style={{ ...s.tab(page === i + 1), minWidth: 36 }} onClick={() => setPage(i + 1)}>{i + 1}</button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
