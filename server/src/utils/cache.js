const store = new Map();

export function getCached(key) {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() <= entry.expiresAt) {
    return { data: entry.data, stale: false };
  }
  return null;
}

export function getStaleCached(key) {
  const entry = store.get(key);
  if (!entry) return null;
  return { data: entry.data, stale: true };
}

export function setCached(key, data, ttlMs) {
  store.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
    savedAt: Date.now(),
  });
}

export const TTL = {
  ASTEROIDS: 30 * 60 * 1000, // 30 minutes
  APOD: 6 * 60 * 60 * 1000,  // 6 hours
  IMAGES: 24 * 60 * 60 * 1000, // 24 hours
};
