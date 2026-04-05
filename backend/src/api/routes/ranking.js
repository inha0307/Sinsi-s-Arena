const { Router } = require('express');
const rankingController = require('../controllers/rankingController');
const authMiddleware = require('../middleware/auth');

const router = Router();

router.get('/', rankingController.getTopRankings);
router.get('/me', authMiddleware, rankingController.getMyRanking);

module.exports = router;
