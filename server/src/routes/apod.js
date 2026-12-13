import { Router } from 'express';
import { z } from 'zod';
import { getApod } from '../services/nasa.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const apodQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  count: z.coerce.number().int().min(1).max(20).optional(),
});

router.get('/', validate(apodQuerySchema, 'query'), async (req, res, next) => {
  try {
    const { date, start, end, count } = req.query;
    const data = await getApod({
      date,
      start_date: start,
      end_date: end,
      count,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
