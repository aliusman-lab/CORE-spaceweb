import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { connectDb, isDbConnected } from './db.js';
import { generalLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/auth.js';
import asteroidsRoutes from './routes/asteroids.js';
import apodRoutes from './routes/apod.js';
import imagesRoutes from './routes/images.js';
import aiRoutes from './routes/ai.js';
import missionsRoutes from './routes/missions.js';
import favoritesRoutes from './routes/favorites.js';
import dashboardRoutes from './routes/dashboard.js';

const app = express();
let dbConnectionPromise;

app.set('trust proxy', 1);
app.use(helmet());
app.use(
  cors({
    origin: env.CLIENT_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api', generalLimiter);

if (process.env.VERCEL) {
  app.use((_req, _res, next) => {
    if (!dbConnectionPromise) {
      dbConnectionPromise = connectDb();
    }
    dbConnectionPromise.then(() => next()).catch(next);
  });
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    db: isDbConnected(),
    aiConfigured: Boolean(env.GEMINI_API_KEY),
    nasaKeyConfigured: env.NASA_API_KEY !== 'DEMO_KEY',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/asteroids', asteroidsRoutes);
app.use('/api/apod', apodRoutes);
app.use('/api/images', imagesRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/missions', missionsRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API route not found.' } });
});

app.use(errorHandler);

async function start() {
  await connectDb();
  app.listen(env.PORT, () => {
    console.log(`[server] CORE API listening on port ${env.PORT}`);
  });
}

if (!process.env.VERCEL) {
  start();
}

export default app;
