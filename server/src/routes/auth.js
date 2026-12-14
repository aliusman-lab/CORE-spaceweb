import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { isDbConnected } from '../db.js';
import { validate } from '../middleware/validate.js';
import { authLimiter } from '../middleware/rateLimit.js';
import { COOKIE_NAME, cookieOptions, requireDb } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

function signToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: '7d' });
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    badges: user.badges || [],
    createdAt: user.createdAt,
  };
}

router.post('/register', authLimiter, requireDb, validate(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError(409, 'EMAIL_EXISTS', 'An account with this email already exists.'));
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      badges: ['Space Explorer'],
    });

    const token = signToken(user._id.toString());
    res.cookie(COOKIE_NAME, token, cookieOptions());
    return res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', authLimiter, requireDb, validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return next(new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.'));
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return next(new AppError(401, 'INVALID_CREDENTIALS', 'Incorrect email or password.'));
    }

    const token = signToken(user._id.toString());
    res.cookie(COOKIE_NAME, token, cookieOptions());
    return res.json({ user: publicUser(user) });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: 0 });
  return res.json({ ok: true });
});

router.get('/me', async (req, res) => {
  if (!isDbConnected()) {
    return res.json({ user: null });
  }
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return res.json({ user: null });
  }
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) return res.json({ user: null });
    return res.json({ user: publicUser(user) });
  } catch {
    return res.json({ user: null });
  }
});

export default router;
