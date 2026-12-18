/**
 * Single place that reads build-time configuration.
 * Only public values live here: VITE_* variables are bundled into the browser build.
 */
const DEFAULT_API_BASE_URL = 'https://ict10-backend.onrender.com/api/v1';

function resolveBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE_URL).trim().replace(/\/+$/, '');
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`VITE_API_BASE_URL is not a valid URL: "${raw}"`);
  }
  const isLocal = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
  // Tokens and personal data must never travel over plain HTTP outside local development.
  if (url.protocol !== 'https:' && !isLocal) {
    throw new Error('VITE_API_BASE_URL must use https:// (http is only allowed for localhost).');
  }
  return url.toString().replace(/\/+$/, '');
}

export const API_BASE_URL = resolveBaseUrl();
/** Render free instances sleep; the first call after idle can take ~30-50s. */
export const REQUEST_TIMEOUT_MS = 45_000;
export const GET_RETRIES = 2;
