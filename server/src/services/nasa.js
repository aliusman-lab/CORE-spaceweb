import { env } from '../config/env.js';
import { getCached, getStaleCached, setCached, TTL } from '../utils/cache.js';
import { AppError } from '../middleware/errorHandler.js';

async function fetchJsonWithTimeout(url, timeoutMs = 25000, retries = 1) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        throw new Error(`NASA API responded with ${res.status}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt < retries) continue;
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }
}

const FALLBACK_APOD = [
  {
    date: '2024-10-14',
    title: 'Carina Nebula Cliffs (JWST)',
    explanation:
      'Captured by the James Webb Space Telescope, this cosmic landscape of gas and dust reveals star-forming regions inside the Carina Nebula roughly 7,600 light-years away.',
    mediaType: 'image',
    url: 'https://images-assets.nasa.gov/image/weic2205a/weic2205a~medium.jpg',
    hdurl: 'https://images-assets.nasa.gov/image/weic2205a/weic2205a~large.jpg',
    copyright: 'NASA, ESA, CSA, STScI',
  },
  {
    date: '2024-09-22',
    title: 'Pillars of Creation (NIRCam)',
    explanation:
      'Towering columns of cool interstellar gas and dust inside the Eagle Nebula glow in near-infrared light as young stars form within their tips.',
    mediaType: 'image',
    url: 'https://images-assets.nasa.gov/image/PIA25433/PIA25433~medium.jpg',
    hdurl: 'https://images-assets.nasa.gov/image/PIA25433/PIA25433~large.jpg',
    copyright: 'NASA, ESA, CSA, STScI',
  },
  {
    date: '2024-08-11',
    title: 'Saturn and Its Icy Rings',
    explanation:
      'Cassini captured Saturn’s sunlit ring system spanning 282,000 kilometers across, composed of billions of water-ice particles.',
    mediaType: 'image',
    url: 'https://images-assets.nasa.gov/image/PIA11141/PIA11141~medium.jpg',
    hdurl: 'https://images-assets.nasa.gov/image/PIA11141/PIA11141~large.jpg',
    copyright: 'NASA / JPL-Caltech / Space Science Institute',
  },
];

export async function getAsteroids(startDate, endDate) {
  const key = `asteroids:${startDate}:${endDate}`;
  const cached = getCached(key);
  if (cached) return { ...cached.data, stale: false };

  const url = `https://api.nasa.gov/neo/rest/v1/feed?start_date=${encodeURIComponent(
    startDate
  )}&end_date=${encodeURIComponent(endDate)}&api_key=${encodeURIComponent(env.NASA_API_KEY)}`;

  try {
    const raw = await fetchJsonWithTimeout(url);
    const items = [];
    const neoByDate = raw.near_earth_objects || {};
    for (const [dateKey, list] of Object.entries(neoByDate)) {
      for (const neo of list) {
        const approach = neo.close_approach_data?.[0] || {};
        const diam = neo.estimated_diameter?.meters || {};
        items.push({
          id: neo.id,
          name: neo.name,
          nasaJplUrl: neo.nasa_jpl_url,
          isPotentiallyHazardous: Boolean(neo.is_potentially_hazardous_asteroid),
          estimatedDiameterMinM: Math.round(diam.estimated_diameter_min || 0),
          estimatedDiameterMaxM: Math.round(diam.estimated_diameter_max || 0),
          closeApproachDate: approach.close_approach_date || dateKey,
          relativeVelocityKms: Number(
            Number(approach.relative_velocity?.kilometers_per_second || 0).toFixed(2)
          ),
          relativeVelocityKmh: Math.round(
            Number(approach.relative_velocity?.kilometers_per_hour || 0)
          ),
          missDistanceKm: Math.round(Number(approach.miss_distance?.kilometers || 0)),
          missDistanceLunar: Number(Number(approach.miss_distance?.lunar || 0).toFixed(2)),
          orbitingBody: approach.orbiting_body || 'Earth',
        });
      }
    }

    const payload = {
      startDate,
      endDate,
      count: items.length,
      items,
    };
    setCached(key, payload, TTL.ASTEROIDS);
    return { ...payload, stale: false };
  } catch (err) {
    const stale = getStaleCached(key);
    if (stale) {
      return { ...stale.data, stale: true };
    }
    throw new AppError(502, 'NASA_UNAVAILABLE', `Unable to reach NASA NeoWs: ${err.message}`);
  }
}

export async function getAsteroidById(id) {
  const key = `asteroid:${id}`;
  const cached = getCached(key);
  if (cached) return { ...cached.data, stale: false };

  const url = `https://api.nasa.gov/neo/rest/v1/neo/${encodeURIComponent(
    id
  )}?api_key=${encodeURIComponent(env.NASA_API_KEY)}`;

  try {
    const neo = await fetchJsonWithTimeout(url);
    const diam = neo.estimated_diameter?.meters || {};
    const approaches = (neo.close_approach_data || []).slice(0, 8).map((a) => ({
      date: a.close_approach_date,
      velocityKms: Number(Number(a.relative_velocity?.kilometers_per_second || 0).toFixed(2)),
      missDistanceKm: Math.round(Number(a.miss_distance?.kilometers || 0)),
      missDistanceLunar: Number(Number(a.miss_distance?.lunar || 0).toFixed(2)),
      orbitingBody: a.orbiting_body || 'Earth',
    }));

    const payload = {
      id: neo.id,
      name: neo.name,
      designation: neo.designation,
      nasaJplUrl: neo.nasa_jpl_url,
      isPotentiallyHazardous: Boolean(neo.is_potentially_hazardous_asteroid),
      absoluteMagnitudeH: neo.absolute_magnitude_h,
      estimatedDiameterMinM: Math.round(diam.estimated_diameter_min || 0),
      estimatedDiameterMaxM: Math.round(diam.estimated_diameter_max || 0),
      approaches,
    };
    setCached(key, payload, TTL.ASTEROIDS);
    return { ...payload, stale: false };
  } catch (err) {
    const stale = getStaleCached(key);
    if (stale) return { ...stale.data, stale: true };
    throw new AppError(502, 'NASA_UNAVAILABLE', `Unable to load asteroid ${id}: ${err.message}`);
  }
}

export async function getApod(params = {}) {
  const queryParts = [`api_key=${encodeURIComponent(env.NASA_API_KEY)}`];
  if (params.date) queryParts.push(`date=${encodeURIComponent(params.date)}`);
  if (params.start_date) queryParts.push(`start_date=${encodeURIComponent(params.start_date)}`);
  if (params.end_date) queryParts.push(`end_date=${encodeURIComponent(params.end_date)}`);
  if (params.count) queryParts.push(`count=${encodeURIComponent(params.count)}`);

  const key = `apod:${queryParts.slice(1).join('&') || 'today'}`;
  const cached = getCached(key);
  if (cached) return { items: cached.data, stale: false };

  const url = `https://api.nasa.gov/planetary/apod?${queryParts.join('&')}`;
  try {
    const raw = await fetchJsonWithTimeout(url);
    const list = Array.isArray(raw) ? raw : [raw];
    const items = list.map((item) => ({
      date: item.date,
      title: item.title,
      explanation: item.explanation,
      mediaType: item.media_type,
      url: item.url,
      hdurl: item.hdurl || item.url,
      copyright: item.copyright || 'NASA / Public Domain',
    }));
    setCached(key, items, TTL.APOD);
    return { items, stale: false };
  } catch (err) {
    const stale = getStaleCached(key);
    if (stale) return { items: stale.data, stale: true };
    console.warn('[nasa] APOD unavailable, serving fallback:', err.message);
    return {
      items: params.count ? FALLBACK_APOD : [FALLBACK_APOD[0]],
      stale: true,
    };
  }
}

export async function searchNasaImages(q) {
  const cleanQ = (q || 'space').trim().toLowerCase();
  const key = `images:${cleanQ}`;
  const cached = getCached(key);
  if (cached) return { items: cached.data, stale: false };

  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(
    cleanQ
  )}&media_type=image&page_size=12`;

  try {
    const raw = await fetchJsonWithTimeout(url);
    const collection = raw.collection?.items || [];
    const items = collection
      .map((entry) => {
        const data = entry.data?.[0] || {};
        const link = entry.links?.find((l) => l.render === 'image') || entry.links?.[0];
        if (!link?.href) return null;
        return {
          nasaId: data.nasa_id || link.href,
          title: data.title || 'NASA Image',
          description: data.description || '',
          dateCreated: data.date_created ? data.date_created.slice(0, 10) : '',
          center: data.center || 'NASA',
          imageUrl: link.href,
        };
      })
      .filter(Boolean);

    setCached(key, items, TTL.IMAGES);
    return { items, stale: false };
  } catch (err) {
    const stale = getStaleCached(key);
    if (stale) return { items: stale.data, stale: true };
    throw new AppError(502, 'NASA_IMAGES_UNAVAILABLE', `Unable to load NASA images: ${err.message}`);
  }
}
