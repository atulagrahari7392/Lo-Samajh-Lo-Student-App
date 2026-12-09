const DEFAULT_LIVE_ORIGIN = 'https://lo-samajh-lo.onrender.com';

export const API_URL: string = (
  import.meta.env.VITE_API_URL || `${DEFAULT_LIVE_ORIGIN}/api`
).replace(/\/+$/, '');

export const BACKEND_ORIGIN: string = (() => {
  const rawSocket = (import.meta.env.VITE_SOCKET_URL || '').trim();
  if (rawSocket) {
    try {
      return new URL(rawSocket).origin;
    } catch {
      return rawSocket.replace(/\/+$/, '');
    }
  }
  try {
    return new URL(API_URL).origin;
  } catch {
    return DEFAULT_LIVE_ORIGIN;
  }
})();

export const SOCKET_URL: string = (
  import.meta.env.VITE_SOCKET_URL || BACKEND_ORIGIN
).replace(/\/+$/, '');

/**
 * Resolves backend-hosted relative paths (/api/... and /uploads/...) against the live Render server.
 * Preserves external URLs (https://, data:, blob:) and local app routes/assets (/logo.png, /courses).
 */
export function resolveBackendUrl(url?: string | null): string {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  if (/^(https?:|data:|blob:)/i.test(trimmed)) {
    return trimmed;
  }

  if (trimmed.startsWith('/api/')) {
    return `${API_URL}${trimmed.slice(4)}`;
  }

  if (trimmed === '/api') {
    return API_URL;
  }

  if (trimmed.startsWith('/uploads/')) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }

  return trimmed;
}
