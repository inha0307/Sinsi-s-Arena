import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store';
import api from './utils/api';

import Login from './features/auth/Login';
import Register from './features/auth/Register';
import Lobby from './features/lobby/Lobby';
import GameBoard from './features/game/GameBoard';
import Ranking from './features/ranking/Ranking';
import Marketplace from './features/marketplace/Marketplace';

function RequireAuth({ children }) {
  const token = useAuthStore(s => s.token);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const { token, setAuth } = useAuthStore();

  useEffect(() => {
    if (token) {
      api.get('/auth/me')
        .then(({ data }) => setAuth(data, token))
        .catch(() => useAuthStore.getState().logout());
    }
  }, []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/lobby" element={<RequireAuth><Lobby /></RequireAuth>} />
      <Route path="/game" element={<RequireAuth><GameBoard /></RequireAuth>} />
      <Route path="/ranking" element={<RequireAuth><Ranking /></RequireAuth>} />
      <Route path="/marketplace" element={<RequireAuth><Marketplace /></RequireAuth>} />
      <Route path="*" element={<Navigate to={token ? '/lobby' : '/login'} replace />} />
    </Routes>
  );
}
