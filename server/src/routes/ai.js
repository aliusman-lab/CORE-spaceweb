import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../middleware/validate.js';
import { aiLimiter } from '../middleware/rateLimit.js';
import { requireAuth, requireDb } from '../middleware/auth.js';
import { Mission } from '../models/Mission.js';
import {
  streamOrbitChat,
  generateMissionOutline,
  generateMissionReport,
} from '../services/gemini.js';
import { AppError } from '../middleware/errorHandler.js';

const router = Router();

const chatSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(2000),
  mode: z.enum(['explain', 'mission', 'report']).default('explain'),
  context: z.string().max(3000).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      })
    )
    .max(10)
    .optional(),
});

router.post('/chat', aiLimiter, validate(chatSchema), async (req, res, next) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  try {
    await streamOrbitChat({
      message: req.body.message,
      mode: req.body.mode,
      context: req.body.context,
      history: req.body.history || [],
      onChunk: (text) => {
        res.write(`data: ${JSON.stringify({ text })}\n\n`);
      },
    });
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    const message = err?.message || 'ORBIT AI is temporarily unavailable.';
    const code = err?.code || 'AI_ERROR';
    res.write(`data: ${JSON.stringify({ error: { code, message } })}\n\n`);
    res.end();
    if (!res.headersSent) next(err);
  }
});

const outlineSchema = z.object({
  missionId: z.string().optional(),
  name: z.string().trim().min(1).max(120),
  destination: z.object({
    type: z.enum(['moon', 'planet', 'asteroid']),
    name: z.string().trim().min(1).max(80),
    refId: z.string().optional(),
  }),
  missionType: z.enum(['flyby', 'orbiter', 'lander', 'sample return']),
  objective: z.string().trim().min(1).max(400),
  description: z.string().max(2000).optional(),
});

router.post('/mission-outline', aiLimiter, requireDb, requireAuth, validate(outlineSchema), async (req, res, next) => {
  try {
    const outline = await generateMissionOutline(req.body);
    if (req.body.missionId) {
      const mission = await Mission.findOne({ _id: req.body.missionId, owner: req.userId });
      if (mission) {
        mission.aiOutline = outline;
        await mission.save();
      }
    }
    res.json({ outline });
  } catch (err) {
    next(err);
  }
});

router.post('/mission-report/:id', aiLimiter, requireDb, requireAuth, async (req, res, next) => {
  try {
    const mission = await Mission.findOne({ _id: req.params.id, owner: req.userId });
    if (!mission) {
      return next(new AppError(404, 'MISSION_NOT_FOUND', 'Mission not found.'));
    }
    const report = await generateMissionReport(mission);
    mission.aiReport = report;
    await mission.save();
    return res.json({ report, mission });
  } catch (err) {
    return next(err);
  }
});

export default router;
