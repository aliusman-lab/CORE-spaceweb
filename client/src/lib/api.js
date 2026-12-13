const API_BASE = !import.meta.env.PROD && import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

let wakingCallback = null;

export function onServerWaking(cb) {
  wakingCallback = cb;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetch(path, options = {}, { retries = 2 } = {}) {
  const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
  const headers = {
    ...(options.body && !(options.body instanceof FormData)
      ? { 'Content-Type': 'application/json' }
      : {}),
    ...options.headers,
  };

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutMs = attempt === 0 ? 22000 : 28000;
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      const res = await fetch(url, {
        ...options,
        headers,
        credentials: 'include',
        signal: options.signal || controller.signal,
      });

      clearTimeout(timer);

      if ((res.status === 502 || res.status === 503) && attempt < retries) {
        wakingCallback?.(true);
        await delay(2500);
        continue;
      }

      wakingCallback?.(false);

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : null;

      if (!res.ok) {
        const message = data?.error?.message || `Request failed (${res.status})`;
        const code = data?.error?.code || 'REQUEST_ERROR';
        const err = new Error(message);
        err.code = code;
        err.status = res.status;
        throw err;
      }

      return data;
    } catch (err) {
      if (err.name === 'AbortError' || err.message === 'Failed to fetch') {
        if (attempt < retries) {
          wakingCallback?.(true);
          await delay(2500);
          continue;
        }
        wakingCallback?.(false);
        const netErr = new Error('Unable to reach the server. It may be waking up—please try again.');
        netErr.code = 'NETWORK_ERROR';
        throw netErr;
      }
      wakingCallback?.(false);
      throw err;
    }
  }
}

export { API_BASE };
