import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuthStore } from '../../store';

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)' },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,200,100,0.2)', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 420 },
  title: { textAlign: 'center', fontSize: '1.6rem', fontWeight: 'bold', color: '#f5c542', marginBottom: '1.5rem' },
  label: { display: 'block', color: '#c4a265', fontSize: '0.85rem', marginBottom: '0.4rem' },
  input: { width: '100%', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,200,100,0.25)', borderRadius: 8, color: '#e8d5b0', fontSize: '1rem', outline: 'none', marginBottom: '1rem' },
  button: { width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg, #c8960c, #f5c542)', border: 'none', borderRadius: 8, color: '#0a0a0f', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer' },
  error: { color: '#ff6b6b', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' },
  link: { textAlign: 'center', marginTop: '1.2rem', color: '#8b7355', fontSize: '0.85rem' },
  linkA: { color: '#f5c542', textDecoration: 'none' },
  hint: { color: '#6b5a3e', fontSize: '0.75rem', marginTop: '-0.6rem', marginBottom: '1rem' },
};

export default function Register() {
  const [form, setForm] = useState({ username: '', email: '', password: '', recommenderUsername: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      setAuth(data.user, data.token);
      navigate('/lobby');
    } catch (err) {
      setError(err.response?.data?.error || '회원가입에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.title}>신시의 판 가입</div>
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>닉네임</label>
          <input style={styles.input} value={form.username} onChange={set('username')} placeholder="2~20자" required minLength={2} maxLength={20} />
          <label style={styles.label}>이메일</label>
          <input style={styles.input} type="email" value={form.email} onChange={set('email')} placeholder="이메일 주소" required />
          <label style={styles.label}>비밀번호</label>
          <input style={styles.input} type="password" value={form.password} onChange={set('password')} placeholder="8자 이상" required minLength={8} />
          <label style={styles.label}>추천인 닉네임 (선택)</label>
          <input style={styles.input} value={form.recommenderUsername} onChange={set('recommenderUsername')} placeholder="추천인 닉네임" />
          <div style={styles.hint}>추천인 입력 시 양측 200코인 지급!</div>
          {error && <div style={styles.error}>{error}</div>}
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? '가입 중...' : '모험 시작'}
          </button>
        </form>
        <div style={styles.link}>
          이미 계정이 있으신가요? <Link to="/login" style={styles.linkA}>로그인</Link>
        </div>
      </div>
    </div>
  );
}
