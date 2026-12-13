import { Router } from 'express';
import { z } from 'zod';
import { Mission } from '../models/Mission.js';
import { User } from '../models/User.js';
import { requireAuth, requireDb } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();
router.use(requireDb, requireAuth);

const stageSchema = z.object({
  _id: z.string().optional(),
  title: z.string().trim().min(1).max(120),
  notes: z.string().max(1000).default(''),
  status: z.enum(['planned', 'in_progress', 'completed']).default('planned'),
  order: z.number().int().min(0),
});

const missionBodySchema = z.object({
  name: z.string().trim().min(2, 'Mission name is too short').max(120),
  destination: z.object({
    type: z.enum(['moon', 'planet', 'asteroid']),
    name: z.string().trim().min(1).max(80),
    refId: z.string().max(80).default(''),
  }),
  missionType: z.enum(['flyby', 'orbiter', 'lander', 'sample return']),
  objective: z.string().trim().min(4, 'Objective is required').max(400),
  description: z.string().max(2000).default(''),
  status: z.enum(['draft', 'active', 'completed']).default('draft'),
  stages: z.array(stageSchema).min(1).max(15).optional(),
  aiOutline: z.string().optional(),
  aiReport: z.string().optional(),
});

router.get('/', async (req, res, next) => {
  try {
    const missions = await Mission.find({ owner: req.userId }).sort({ updatedAt: -1 });
    res.json({ missions });
  } catch (err) {
    next(err);
  }
});

router.post('/', validate(missionBodySchema), async (req, res, next) => {
  try {
    const mission = await Mission.create({
      ...req.body,
      owner: req.userId,
    });

    await User.updateOne(
      { _id: req.userId },
      { $addToSet: { badges: 'First Mission' } }
    );

    res.status(201).json({ mission });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const mission = await Mission.findOne({ _id: req.params.id, owner: req.userId });
    if (!mission) {
      return next(new AppError(404, 'MISSION_NOT_FOUND', 'Mission not found.'));
    }
    return res.json({ mission });
  } catch (err) {
    return next(err);
  }
});

router.put('/:id', validate(missionBodySchema.partial()), async (req, res, next) => {
  try {
    const mission = await Mission.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!mission) {
      return next(new AppError(404, 'MISSION_NOT_FOUND', 'Mission not found.'));
    }
    return res.json({ mission });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Mission.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!deleted) {
      return next(new AppError(404, 'MISSION_NOT_FOUND', 'Mission not found.'));
    }
    return res.json({ ok: true });
  } catch (err) {
    return next(err);
  }
});

export default router;
