require('dotenv').config();

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const config = require('./config');
const setupSocket = require('./socket');

// API 라우트
const authRoutes = require('./api/routes/auth');
const cardsRoutes = require('./api/routes/cards');
const marketplaceRoutes = require('./api/routes/marketplace');
const rankingRoutes = require('./api/routes/ranking');

const app = express();
const server = http.createServer(app);

// Socket.io 설정
const io = new Server(server, {
  cors: {
    origin: config.frontendUrl,
    credentials: true,
  },
});

// Express 미들웨어
app.use(cors({ origin: config.frontendUrl, credentials: true }));
app.use(express.json());

// 헬스체크
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// API 라우트 등록
app.use('/api/auth', authRoutes);
app.use('/api/cards', cardsRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/ranking', rankingRoutes);

// 전역 에러 핸들러
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: '서버 내부 오류가 발생했습니다.' });
});

// Socket.io 핸들러 설정
setupSocket(io);

// 서버 시작
server.listen(config.apiPort, () => {
  console.log(`[Server] API & Game 서버 실행 중: http://localhost:${config.apiPort}`);
  console.log(`[Server] 환경: ${config.nodeEnv}`);
});

module.exports = { app, server };
