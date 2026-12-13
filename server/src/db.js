import mongoose from 'mongoose';
import { env } from './config/env.js';

let connected = false;

export async function connectDb() {
  if (!env.MONGODB_URI) {
    console.warn('[db] MONGODB_URI not set. Running in no-database mode (Solar System, Simulator, Learn, and NASA tools still work).');
    connected = false;
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    connected = true;
    console.log('[db] Connected to MongoDB.');
    return true;
  } catch (err) {
    connected = false;
    console.error('[db] MongoDB connection failed:', err.message);
    return false;
  }
}

export function isDbConnected() {
  return connected && mongoose.connection.readyState === 1;
}
