// Shared API URL builder for local Vite proxy and deployed Vercel -> Render requests

function normalizeBaseUrl(raw = '') {
  const trimmed = raw.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (!/^https?:\/\//i.test(trimmed) && !trimmed.startsWith('/')) {
    return `https://${trimmed}`;
  }
  return trimmed;
}

export const API_BASE = normalizeBaseUrl(import.meta.env.VITE_API_URL || '');

export function buildApiUrl(path) {
  if (!API_BASE) return path;
  return API_BASE.endsWith('/api')
    ? `${API_BASE}${path.replace(/^\/api/, '')}`
    : `${API_BASE}${path}`;
}

export async function parseJsonSafely(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
