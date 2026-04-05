const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function getAllCards(req, res) {
  const { type, attribute } = req.query;

  const where = {};
  if (type) where.type = type;
  if (attribute) where.attribute = attribute;

  const cards = await prisma.card.findMany({
    where,
    orderBy: [{ type: 'asc' }, { card_id: 'asc' }],
  });

  res.json(cards);
}

async function getMyDecks(req, res) {
  const decks = await prisma.deck.findMany({
    where: { user_id: req.user.id },
    include: {
      deck_cards: { include: { card: true } },
    },
  });
  res.json(decks);
}

async function createDeck(req, res) {
  const { name, cardIds } = req.body;
  // cardIds: [{ card_id, quantity }]

  const deck = await prisma.deck.create({
    data: {
      user_id: req.user.id,
      name,
      deck_cards: {
        create: cardIds.map(c => ({ card_id: c.card_id, quantity: c.quantity || 1 })),
      },
    },
    include: { deck_cards: { include: { card: true } } },
  });

  res.status(201).json(deck);
}

async function getDeckForGame(req, res) {
  const { deckId } = req.params;

  const deck = await prisma.deck.findFirst({
    where: { deck_id: parseInt(deckId), user_id: req.user.id },
    include: { deck_cards: { include: { card: true } } },
  });

  if (!deck) return res.status(404).json({ error: '덱을 찾을 수 없습니다.' });

  // flat 카드 리스트 (quantity 수만큼 반복)
  const flatCards = [];
  for (const dc of deck.deck_cards) {
    for (let i = 0; i < dc.quantity; i++) {
      flatCards.push(dc.card);
    }
  }

  res.json({ deckId: deck.deck_id, name: deck.name, cards: flatCards });
}

module.exports = { getAllCards, getMyDecks, createDeck, getDeckForGame };
