import { useEffect, useRef } from 'react';

/**
 * Re-runs a refresh callback when the app/WebView returns to foreground or focus,
 * throttled by `minIntervalMs` to avoid redundant network bursts.
 */
export function useAutoRefreshOnFocus(
  onRefresh: () => void,
  minIntervalMs: number = 15000
) {
  const lastRunRef = useRef<number>(Date.now());
  const callbackRef = useRef(onRefresh);
  callbackRef.current = onRefresh;

  useEffect(() => {
    const maybeRefresh = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      const now = Date.now();
      if (now - lastRunRef.current >= minIntervalMs) {
        lastRunRef.current = now;
        callbackRef.current();
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        maybeRefresh();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('focus', maybeRefresh);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('focus', maybeRefresh);
    };
  }, [minIntervalMs]);
}
