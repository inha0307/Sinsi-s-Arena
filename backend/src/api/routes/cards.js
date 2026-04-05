const { Router } = require('express');
const cardsController = require('../controllers/cardsController');
const authMiddleware = require('../middleware/auth');

const router = Router();

router.get('/', cardsController.getAllCards);
router.get('/decks', authMiddleware, cardsController.getMyDecks);
router.post('/decks', authMiddleware, cardsController.createDeck);
router.get('/decks/:deckId', authMiddleware, cardsController.getDeckForGame);

module.exports = router;
