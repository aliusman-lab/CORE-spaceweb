import { Router } from 'express';
import { z } from 'zod';
import { Favorite } from '../models/Favorite.js';
import { User } from '../models/User.js';
import { requireAuth, requireDb } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(requireDb, requireAuth);

const favoriteSchema = z.object({
  kind: z.enum(['apod', 'planet', 'asteroid']),
  refId: z.string().trim().min(1).max(200),
  title: z.string().trim().min(1).max(200),
  imageUrl: z.string().max(1000).default(''),
  meta: z.record(z.any()).default({}),
});

router.get('/', async (req, res, next) => {
  try {
    const favorites = await Favorite.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json({ favorites });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(favoriteSchema), async (req, res, next) => {
  try {
    const favorite = await Favorite.findOneAndUpdate(
      { owner: req.userId, kind: req.body.kind, refId: req.body.refId },
      { $set: { title: req.body.title, imageUrl: req.body.imageUrl, meta: req.body.meta } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    await User.updateOne(
      { _id: req.userId },
      { $addToSet: { badges: 'Cosmic Collector' } }
    );

    res.status(201).json({ favorite });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Favorite.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!deleted) {
      return next(new AppError(404, 'FAVORITE_NOT_FOUND', 'Favourite not found.'));
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
