import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { isDbConnected } from '../db.js';
import { AppError } from './errorHandler.js';

export const COOKIE_NAME = 'core_token';

export function cookieOptions() {
  const isProd = env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  };
}

export function requireDb(_req, _res, next) {
  if (!isDbConnected()) {
    return next(
      new AppError(
        503,
        'DB_UNAVAILABLE',
        'Database is not configured. Add MONGODB_URI to server/.env to enable accounts, missions, and favourites.'
      )
    );
  }
  return next();
}

export function requireAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Please sign in to continue.'));
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    req.userId = payload.sub;
    return next();
  } catch {
    return next(new AppError(401, 'INVALID_TOKEN', 'Your session expired. Please sign in again.'));
  }
}
