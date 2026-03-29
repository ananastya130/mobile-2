import { Router, Response } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../index';

const router = Router();
router.use(authenticate);

// GET /api/stats/overview — mood overview for charts
router.get('/overview', async (req: AuthRequest, res: Response) => {
  const days = Number(req.query.days) || 30;
  const from = new Date();
  from.setDate(from.getDate() - days);

  const moods = await prisma.mood.findMany({
    where: { userId: req.userId, createdAt: { gte: from } },
    orderBy: { createdAt: 'asc' },
    select: { score: true, emoji: true, label: true, factors: true, createdAt: true },
  });

  const totalNotes = await prisma.note.count({ where: { userId: req.userId } });
  const totalMoods = await prisma.mood.count({ where: { userId: req.userId } });

  // Average mood per day
  const dailyAverages: Record<string, { sum: number; count: number }> = {};
  for (const mood of moods) {
    const day = mood.createdAt.toISOString().slice(0, 10);
    if (!dailyAverages[day]) dailyAverages[day] = { sum: 0, count: 0 };
    dailyAverages[day].sum += mood.score;
    dailyAverages[day].count += 1;
  }

  const dailyChart = Object.entries(dailyAverages).map(([date, { sum, count }]) => ({
    date,
    average: parseFloat((sum / count).toFixed(2)),
    count,
  }));

  // Mood distribution
  const distribution: Record<string, number> = {};
  for (const mood of moods) {
    distribution[mood.label] = (distribution[mood.label] || 0) + 1;
  }

  // Top factors
  const factorCount: Record<string, number> = {};
  for (const mood of moods) {
    for (const factor of mood.factors) {
      factorCount[factor] = (factorCount[factor] || 0) + 1;
    }
  }
  const topFactors = Object.entries(factorCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([factor, count]) => ({ factor, count }));

  const avgScore = moods.length > 0
    ? parseFloat((moods.reduce((s, m) => s + m.score, 0) / moods.length).toFixed(2))
    : null;

  res.json({
    period: { days, from: from.toISOString() },
    summary: { totalMoods, totalNotes, avgScore, moodsInPeriod: moods.length },
    dailyChart,
    distribution,
    topFactors,
  });
});

// GET /api/stats/streak — consecutive days tracking
router.get('/streak', async (req: AuthRequest, res: Response) => {
  const moods = await prisma.mood.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: 'desc' },
    select: { createdAt: true },
  });

  const days = new Set(moods.map(m => m.createdAt.toISOString().slice(0, 10)));
  let streak = 0;
  const today = new Date();

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    if (days.has(key)) streak++;
    else break;
  }

  res.json({ streak, totalDays: days.size });
});

export default router;
