import { Router } from 'express';
import { z } from 'zod';
import { getAsteroids, getAsteroidById } from '../services/nasa.js';
import { validate } from '../middleware/validate.js';

const router = Router();

function formatDate(d) {
  return d.toISOString().slice(0, 10);
}

const listQuerySchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

router.get('/', validate(listQuerySchema, 'query'), async (req, res, next) => {
  try {
    const today = new Date();
    const weekLater = new Date(today.getTime() + 6 * 24 * 60 * 60 * 1000);
    const start = req.query.start || formatDate(today);
    const end = req.query.end || formatDate(weekLater);
    const data = await getAsteroids(start, end);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const data = await getAsteroidById(req.params.id);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
