import { Router, Response } from 'express';
import { body, query, validationResult } from 'express-validator';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../index';

const router = Router();
router.use(authenticate);

const noteValidation = [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Заголовок от 1 до 200 символов'),
  body('content').trim().isLength({ min: 1 }).withMessage('Содержимое не может быть пустым'),
  body('tags').optional().isArray(),
  body('moodScore').optional().isInt({ min: 1, max: 10 }),
  body('isPrivate').optional().isBoolean(),
];

// GET /api/notes — search & pagination
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('search').optional().isString(),
  query('tag').optional().isString(),
], async (req: AuthRequest, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const search = req.query.search as string | undefined;
  const tag = req.query.tag as string | undefined;

  const where: Record<string, unknown> = { userId: req.userId };

  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (tag) {
    where.tags = { has: tag };
  }

  const [notes, total] = await Promise.all([
    prisma.note.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
      select: { id: true, title: true, tags: true, moodScore: true, isPrivate: true, createdAt: true, updatedAt: true, content: true },
    }),
    prisma.note.count({ where }),
  ]);

  res.json({ data: notes, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

// GET /api/notes/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const note = await prisma.note.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!note) return res.status(404).json({ error: 'Заметка не найдена' });
  res.json(note);
});

// POST /api/notes
router.post('/', noteValidation, async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { title, content, tags, moodScore, isPrivate } = req.body;
  const note = await prisma.note.create({
    data: {
      userId: req.userId!,
      title,
      content,
      tags: tags || [],
      moodScore,
      isPrivate: isPrivate ?? true,
    },
  });
  res.status(201).json(note);
});

// PATCH /api/notes/:id
router.patch('/:id', noteValidation, async (req: AuthRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const existing = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: 'Заметка не найдена' });

  const { title, content, tags, moodScore, isPrivate } = req.body;
  const note = await prisma.note.update({
    where: { id: req.params.id },
    data: { title, content, tags, moodScore, isPrivate },
  });
  res.json(note);
});

// DELETE /api/notes/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const existing = await prisma.note.findFirst({ where: { id: req.params.id, userId: req.userId } });
  if (!existing) return res.status(404).json({ error: 'Заметка не найдена' });
  await prisma.note.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;
