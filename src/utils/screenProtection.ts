import { useEffect } from 'react';

let activeProtectionLocks = 0;

function applyNativeFlagSecure(enabled: boolean) {
  try {
    const win = window as any;
    if (win?.AndroidSecurity && typeof win.AndroidSecurity.setSecureScreen === 'function') {
      win.AndroidSecurity.setSecureScreen(Boolean(enabled));
    }
  } catch {
    // Web browser fallback (no-op)
  }
}

export function acquireScreenProtection(): () => void {
  activeProtectionLocks += 1;
  if (activeProtectionLocks === 1) {
    applyNativeFlagSecure(true);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    activeProtectionLocks = Math.max(0, activeProtectionLocks - 1);
    if (activeProtectionLocks === 0) {
      applyNativeFlagSecure(false);
    }
  };
}

export function useScreenProtection(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    return acquireScreenProtection();
  }, [enabled]);
}
