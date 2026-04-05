const { Router } = require('express');
const { body } = require('express-validator');
const marketplaceController = require('../controllers/marketplaceController');
const authMiddleware = require('../middleware/auth');

const router = Router();

const transactionRules = [
  body('cardId').notEmpty().withMessage('카드 ID가 필요합니다.'),
  body('price').isInt({ min: 1 }).withMessage('가격은 1 이상이어야 합니다.'),
  body('sellerId').isInt({ min: 1 }).withMessage('판매자 ID가 필요합니다.'),
];

router.get('/', marketplaceController.getTransactions);
router.get('/my', authMiddleware, marketplaceController.getMyTransactions);
router.post('/', authMiddleware, transactionRules, marketplaceController.createTransaction);

module.exports = router;
