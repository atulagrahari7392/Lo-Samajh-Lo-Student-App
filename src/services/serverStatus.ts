import { API_URL } from '../config/env';

export type ServerConnectionState = 'checking' | 'online' | 'waking' | 'offline';

interface ServerStatusSnapshot {
  state: ServerConnectionState;
  lastError: string | null;
  retryCount: number;
  dismissed: boolean;
}

type Listener = (snapshot: ServerStatusSnapshot) => void;

let snapshot: ServerStatusSnapshot = {
  state: typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'checking',
  lastError: null,
  retryCount: 0,
  dismissed: false,
};

const listeners = new Set<Listener>();
let activeWakeCheck: Promise<boolean> | null = null;

function notify() {
  const copy = { ...snapshot };
  listeners.forEach((fn) => fn(copy));
}

export function subscribeServerStatus(listener: Listener): () => void {
  listeners.add(listener);
  listener({ ...snapshot });
  return () => {
    listeners.delete(listener);
  };
}

export function getServerStatus(): ServerStatusSnapshot {
  return { ...snapshot };
}

export function markServerOnline() {
  if (snapshot.state === 'online' && !snapshot.lastError) return;
  snapshot = {
    state: 'online',
    lastError: null,
    retryCount: 0,
    dismissed: false,
  };
  notify();
}

export function markServerIssue(kind: 'waking' | 'offline', reason?: string) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    snapshot = {
      ...snapshot,
      state: 'offline',
      lastError: reason || 'No internet connection detected.',
      dismissed: false,
    };
  } else {
    snapshot = {
      ...snapshot,
      state: kind,
      lastError: reason || 'Server is waking up. Please wait a moment.',
      dismissed: false,
    };
  }
  notify();
}

export function dismissServerOverlay() {
  snapshot = { ...snapshot, dismissed: true };
  notify();
}

export async function pingRenderServer(showWakingAfterMs = 2400): Promise<boolean> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    markServerIssue('offline', 'You appear to be offline. Turn on Mobile Data or Wi-Fi and retry.');
    return false;
  }

  if (activeWakeCheck) {
    return activeWakeCheck;
  }

  activeWakeCheck = (async () => {
    let slowTimer: ReturnType<typeof setTimeout> | null = null;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    if (snapshot.state !== 'online') {
      slowTimer = setTimeout(() => {
        if (snapshot.state !== 'online') {
          snapshot = {
            ...snapshot,
            state: 'waking',
            lastError: 'Render server is waking up from sleep mode...',
            dismissed: false,
          };
          notify();
        }
      }, showWakingAfterMs);
    }

    try {
      const res = await fetch(`${API_URL}/health`, {
        method: 'GET',
        cache: 'no-store',
        signal: controller.signal,
      });

      if (res.ok) {
        markServerOnline();
        return true;
      }

      snapshot = {
        ...snapshot,
        state: 'waking',
        retryCount: snapshot.retryCount + 1,
        lastError: `Server returned status ${res.status}. Waking up backend...`,
        dismissed: false,
      };
      notify();
      return false;
    } catch (err: any) {
      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      snapshot = {
        ...snapshot,
        state: isOffline ? 'offline' : 'waking',
        retryCount: snapshot.retryCount + 1,
        lastError: isOffline
          ? 'No internet connection. Check Wi-Fi or mobile data.'
          : err?.name === 'AbortError'
          ? 'Render server is taking longer than usual to wake up.'
          : 'Unable to reach Lo Samajh Lo server right now.',
        dismissed: false,
      };
      notify();
      return false;
    } finally {
      clearTimeout(timeoutId);
      if (slowTimer) clearTimeout(slowTimer);
      activeWakeCheck = null;
    }
  })();

  return activeWakeCheck;
}
