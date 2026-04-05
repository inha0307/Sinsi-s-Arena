import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuthStore } from '../../store';

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #0a0a0f 0%, #1a0a2e 100%)' },
  card: { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,200,100,0.2)', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 400 },
  title: { textAlign: 'center', fontSize: '1.8rem', fontWeight: 'bold', color: '#f5c542', marginBottom: '0.3rem' },
  subtitle: { textAlign: 'center', color: '#8b7355', fontSize: '0.85rem', marginBottom: '2rem' },
  label: { display: 'block', color: '#c4a265', fontSize: '0.85rem', marginBottom: '0.4rem' },
  input: { width: '100%', padding: '0.75rem 1rem', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,200,100,0.25)', borderRadius: 8, color: '#e8d5b0', fontSize: '1rem', outline: 'none', marginBottom: '1.2rem' },
  button: { width: '100%', padding: '0.85rem', background: 'linear-gradient(135deg, #c8960c, #f5c542)', border: 'none', borderRadius: 8, color: '#0a0a0f', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer' },
  error: { color: '#ff6b6b', fontSize: '0.85rem', marginBottom: '1rem', textAlign: 'center' },
  link: { textAlign: 'center', marginTop: '1.2rem', color: '#8b7355', fontSize: '0.85rem' },
  linkA: { color: '#f5c542', textDecoration: 'none' },
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore(s => s.setAuth);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.token);
      navigate('/lobby');
    } catch (err) {
      setError(err.response?.data?.error || '로그인에 실패했습니다.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.title}>신시의 판</div>
        <div style={styles.subtitle}>요괴와 환수</div>
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>이메일</label>
          <input style={styles.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="이메일 주소" required />
          <label style={styles.label}>비밀번호</label>
          <input style={styles.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="비밀번호" required />
          {error && <div style={styles.error}>{error}</div>}
          <button style={styles.button} type="submit" disabled={loading}>
            {loading ? '로그인 중...' : '입장하기'}
          </button>
        </form>
        <div style={styles.link}>
          계정이 없으신가요? <Link to="/register" style={styles.linkA}>회원가입</Link>
        </div>
      </div>
    </div>
  );
}
