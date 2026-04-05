require('dotenv').config();

module.exports = {
  apiPort: parseInt(process.env.API_PORT) || 3000,
  gamePort: parseInt(process.env.GAME_PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  redis: {
    url: process.env.REDIS_URL || 'redis://localhost:6379',
  },

  game: {
    startingHp: 100,
    startingHandSize: 5,
    drawPerTurn: 2,
    playersPerRoom: 4,
    coinsPerWin: 500,
    coinsPerParticipation: 100,
    rankingPointsPerWin: 30,
    rankingPointsPerLoss: -15,
    marketplaceFeePercent: 5,
  },
};
