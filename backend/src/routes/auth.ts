import { Router, Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../index';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();

const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Некорректный email'),
  body('password').isLength({ min: 8 }).withMessage('Пароль минимум 8 символов'),
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Имя от 2 до 50 символов'),
];

const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

router.post('/register', registerValidation, async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password, name } = req.body;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ error: 'Пользователь с таким email уже существует' });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { email, password: hashedPassword, name },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  const token = generateToken(user.id);
  await createSession(user.id, token);

  res.status(201).json({ user, token });
});

router.post('/login', loginValidation, async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }

  const token = generateToken(user.id);
  await createSession(user.id, token);

  res.json({
    user: { id: user.id, email: user.email, name: user.name },
    token,
  });
});

router.post('/logout', authenticate, async (req: AuthRequest, res: Response) => {
  const token = req.headers.authorization!.slice(7);
  await prisma.session.deleteMany({ where: { token } });
  res.json({ message: 'Вы вышли из системы' });
});

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, email: true, name: true, avatarUrl: true, createdAt: true },
  });
  res.json(user);
});

router.patch('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const { name, avatarUrl } = req.body;
  const user = await prisma.user.update({
    where: { id: req.userId },
    data: { name, avatarUrl },
    select: { id: true, email: true, name: true, avatarUrl: true },
  });
  res.json(user);
});

function generateToken(userId: string): string {
  return jwt.sign({ userId }, process.env.JWT_SECRET!, { expiresIn: '30d' });
}

async function createSession(userId: string, token: string) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30);
  await prisma.session.create({ data: { userId, token, expiresAt } });
}

export default router;
