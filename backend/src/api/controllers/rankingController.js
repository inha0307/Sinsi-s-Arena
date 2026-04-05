const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function getTopRankings(req, res) {
  const { limit = 50 } = req.query;

  const rankings = await prisma.ranking.findMany({
    orderBy: { score: 'desc' },
    take: parseInt(limit),
    include: {
      user: { select: { user_id: true, first_name: true, last_name: true } },
    },
  });

  const result = rankings.map((r, idx) => ({
    rank: idx + 1,
    userId: r.user_id,
    displayName: `${r.user.first_name} ${r.user.last_name}`,
    score: r.score,
    totalGames: r.total_games,
    winRate: Number(r.win_rate),
  }));

  res.json(result);
}

async function getMyRanking(req, res) {
  const ranking = await prisma.ranking.findUnique({
    where: { user_id: req.user.id },
  });

  if (!ranking) return res.status(404).json({ error: '랭킹 정보를 찾을 수 없습니다.' });

  const higherCount = await prisma.ranking.count({
    where: { score: { gt: ranking.score } },
  });

  res.json({
    rank: higherCount + 1,
    score: ranking.score,
    totalGames: ranking.total_games,
    winRate: Number(ranking.win_rate),
  });
}

// 게임 종료 후 랭킹 업데이트 (내부용)
async function updateRankingAfterGame(userId, isWinner, scoreEarned) {
  const ranking = await prisma.ranking.findUnique({ where: { user_id: userId } });
  if (!ranking) return;

  const newTotalGames = ranking.total_games + 1;
  // win_rate: 승리 게임 수 / 전체 게임 수 (score로 승패를 추적하지 않으므로 별도 wins 필드 없이 근사치)
  // 여기서는 score가 올라가면 승, 아니면 패로 간주
  const wins = isWinner ? Math.floor(ranking.score / 30) + 1 : Math.floor(ranking.score / 30);
  const newWinRate = newTotalGames > 0 ? Math.min(100, (wins / newTotalGames) * 100) : 0;

  await prisma.ranking.update({
    where: { user_id: userId },
    data: {
      score: { increment: scoreEarned },
      total_games: { increment: 1 },
      win_rate: parseFloat(newWinRate.toFixed(2)),
    },
  });
}

module.exports = { getTopRankings, getMyRanking, updateRankingAfterGame };
