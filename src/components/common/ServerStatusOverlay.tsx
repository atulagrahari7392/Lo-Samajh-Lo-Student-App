import React, { useEffect, useState } from 'react';
import { WifiOff, RefreshCw, Server, CheckCircle2 } from 'lucide-react';
import {
  dismissServerOverlay,
  pingRenderServer,
  subscribeServerStatus,
  ServerConnectionState,
} from '../../services/serverStatus';

export const ServerStatusOverlay: React.FC = () => {
  const [status, setStatus] = useState<{
    state: ServerConnectionState;
    lastError: string | null;
    retryCount: number;
    dismissed: boolean;
  }>({
    state: 'checking',
    lastError: null,
    retryCount: 0,
    dismissed: false,
  });
  const [retrying, setRetrying] = useState(false);
  const [countdown, setCountdown] = useState(4);

  useEffect(() => {
    const unsub = subscribeServerStatus(setStatus);
    return unsub;
  }, []);

  // Auto-retry while waking up on Render
  useEffect(() => {
    if (status.state !== 'waking' || status.dismissed) return;

    setCountdown(4);
    const tick = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          pingRenderServer(0);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(tick);
  }, [status.state, status.dismissed, status.retryCount]);

  // Listen to browser/WebView online/offline events
  useEffect(() => {
    const handleOnline = () => {
      pingRenderServer(2000);
    };
    const handleOffline = () => {
      pingRenderServer(0);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleManualRetry = async () => {
    setRetrying(true);
    await pingRenderServer(0);
    setRetrying(false);
  };

  if (
    status.dismissed ||
    status.state === 'online' ||
    status.state === 'checking'
  ) {
    return null;
  }

  const isOffline = status.state === 'offline';

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-5 animate-fade-in">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 text-center space-y-5">
        <div className="flex justify-center">
          <img
            src="/logo.png"
            alt="Lo Samajh Lo"
            className="h-16 w-16 aspect-square rounded-full object-cover border border-slate-200/80 shadow-xs"
          />
        </div>

        <div
          className={`w-16 h-16 rounded-2xl mx-auto flex items-center justify-center ${
            isOffline
              ? 'bg-rose-50 text-rose-600 border border-rose-200'
              : 'bg-indigo-50 text-[#6C63FF] border border-indigo-200'
          }`}
        >
          {isOffline ? (
            <WifiOff className="w-8 h-8" />
          ) : (
            <Server className="w-8 h-8 animate-pulse" />
          )}
        </div>

        <div className="space-y-2">
          <h2 className="text-lg font-black text-slate-900">
            {isOffline
              ? 'No Internet Connection'
              : 'Starting Live Learning Server'}
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isOffline
              ? 'Please turn on Mobile Data or Wi-Fi to load your courses, live classes, and mock tests.'
              : 'Render backend sleep mode se wake up ho raha hai (15–30s). Aapke sabhi updates turant load honge.'}
          </p>
          {status.lastError && (
            <p className="text-[11px] font-medium text-slate-400">
              {status.lastError}
            </p>
          )}
        </div>

        {!isOffline && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#6C63FF] animate-ping" />
                Auto-reconnecting...
              </span>
              <span className="font-mono text-[#0B2A63]">{countdown}s</span>
            </div>
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0B2A63] to-[#6C63FF] transition-all duration-1000"
                style={{ width: `${((5 - countdown) / 4) * 100}%` }}
              />
            </div>
          </div>
        )}

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleManualRetry}
            disabled={retrying}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#0B2A63] to-[#6C63FF] text-white font-bold text-xs shadow-lg shadow-[#0B2A63]/25 flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
            <span>{retrying ? 'Connecting...' : 'Retry Connection Now'}</span>
          </button>

          <button
            type="button"
            onClick={dismissServerOverlay}
            className="w-full py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-slate-500" />
            <span>Continue to App</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServerStatusOverlay;
