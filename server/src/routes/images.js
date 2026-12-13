import { Router } from 'express';
import { z } from 'zod';
import { searchNasaImages } from '../services/nasa.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const querySchema = z.object({
  q: z.string().trim().min(1).max(100).default('planet'),
});

router.get('/', validate(querySchema, 'query'), async (req, res, next) => {
  try {
    const data = await searchNasaImages(req.query.q);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
