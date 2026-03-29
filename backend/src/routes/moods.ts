import { Router, Response } from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../index';

const router = Router();
router.use(authenticate);

const moodValidation = [
  body('score').isInt({ min: 1, max: 10 }).withMessage('Оценка от 1 до 10'),
  body('emoji').notEmpty().withMessage('Выберите эмодзи'),
  body('label').notEmpty().withMessage('Выберите метку настроения'),
  body('factors').optional().isArray(),
  body('note').optional().isString().isLength({ max: 500 }),
];

// GET /api/moods — list with pagination & date filter
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('from').optional().isISO8601(),
  query('to').optional().isISO8601(),
], async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const where: Record<string, unknown> = { userId: req.userId };
  if (req.query.from || req.query.to) {
    where.createdAt = {};
    if (req.query.from) (where.createdAt as Record<string, unknown>).gte = new Date(req.query.from as string);
    if (req.query.to) (where.createdAt as Record<string, unknown>).lte = new Date(req.query.to as string);
  }

  const [moods, total] = await Promise.all([
    prisma.mood.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.mood.count({ where }),
  ]);

  res.json({ data: moods, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// GET /api/moods/:id
router.get('/:id', param('id').isString(), async (req: AuthRequest, res: Response) => {
  const mood = await prisma.mood.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!mood) return res.status(404).json({ error: 'Запись настроения не найдена' });
  res.json(mood);
});

// POST /api/moods
router.post('/', moodValidation, async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { score, emoji, label, factors, note } = req.body;
  const mood = await prisma.mood.create({
    data: { userId: req.userId!, score, emoji, label, factors: factors || [], note },
  });
  res.status(201).json(mood);
});

// PATCH /api/moods/:id
router.patch('/:id', moodValidation, async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const existing = await prisma.mood.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: 'Запись настроения не найдена' });

  const { score, emoji, label, factors, note } = req.body;
  const mood = await prisma.mood.update({
    where: { id: req.params.id },
    data: { score, emoji, label, factors, note },
  });
  res.json(mood);
});

// DELETE /api/moods/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const existing = await prisma.mood.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: 'Запись настроения не найдена' });
  await prisma.mood.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;
