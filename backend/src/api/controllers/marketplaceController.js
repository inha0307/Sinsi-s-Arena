const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// 거래 내역 조회 (최근 100건)
async function getTransactions(req, res) {
  const { cardId, page = 1 } = req.query;
  const limit = 20;
  const skip = (parseInt(page) - 1) * limit;

  const where = {};
  if (cardId) where.transacted_card_id = cardId;

  const [transactions, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: {
        card: true,
        purchaser: { select: { user_id: true, first_name: true, last_name: true } },
        seller: { select: { user_id: true, first_name: true, last_name: true } },
      },
      orderBy: { transaction_date: 'desc' },
      skip,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  res.json({ transactions, total, page: parseInt(page), totalPages: Math.ceil(total / limit) });
}

// 카드 거래 등록 (Transaction에 직접 기록 — 즉시 거래 방식)
async function createTransaction(req, res) {
  const { sellerId, cardId, price } = req.body;
  const purchaserId = req.user.id;

  if (purchaserId === parseInt(sellerId)) {
    return res.status(400).json({ error: '자신과 거래할 수 없습니다.' });
  }

  const card = await prisma.card.findUnique({ where: { card_id: cardId } });
  if (!card) return res.status(404).json({ error: '존재하지 않는 카드입니다.' });

  const transaction = await prisma.transaction.create({
    data: {
      purchaser_id: purchaserId,
      seller_id: parseInt(sellerId),
      price: parseInt(price),
      transacted_card_id: cardId,
    },
    include: { card: true },
  });

  res.status(201).json(transaction);
}

// 내 거래 내역
async function getMyTransactions(req, res) {
  const userId = req.user.id;

  const transactions = await prisma.transaction.findMany({
    where: {
      OR: [{ purchaser_id: userId }, { seller_id: userId }],
    },
    include: {
      card: true,
      purchaser: { select: { user_id: true, first_name: true, last_name: true } },
      seller: { select: { user_id: true, first_name: true, last_name: true } },
    },
    orderBy: { transaction_date: 'desc' },
    take: 50,
  });

  res.json(transactions);
}

module.exports = { getTransactions, createTransaction, getMyTransactions };
