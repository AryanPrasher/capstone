// Shared API URL builder for local Vite proxy and deployed Vercel -> Render requests

const RAW_API_BASE = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');

export function buildApiUrl(path) {
  if (!RAW_API_BASE) return path;
  return RAW_API_BASE.endsWith('/api')
    ? `${RAW_API_BASE}${path.replace(/^\/api/, '')}`
    : `${RAW_API_BASE}${path}`;
}

export async function parseJsonSafely(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}
