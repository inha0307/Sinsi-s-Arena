const { Router } = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

const router = Router();

const registerRules = [
  body('username').isLength({ min: 2, max: 20 }).withMessage('아이디는 2~20자여야 합니다.'),
  body('email').isEmail().withMessage('유효한 이메일을 입력하세요.'),
  body('password').isLength({ min: 8 }).withMessage('비밀번호는 8자 이상이어야 합니다.'),
];

router.post('/register', registerRules, authController.register);
router.post('/login', authController.login);
router.get('/me', authMiddleware, authController.getMe);

module.exports = router;
