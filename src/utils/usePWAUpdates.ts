import { useEffect } from 'react';
import { registerSW } from 'virtual:pwa-register';

const UPDATE_POLL_INTERVAL_MS = 15 * 60 * 1000;
const MIN_UPDATE_CHECK_GAP_MS = 60 * 1000;

export function shouldCheckForSWUpdate(
  lastCheckedAt: number,
  now: number,
  isOnline: boolean,
  minGapMs = MIN_UPDATE_CHECK_GAP_MS
): boolean {
  if (!isOnline) return false;
  return now - lastCheckedAt >= minGapMs;
}

export function usePWAUpdates(): void {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    let registrationRef: ServiceWorkerRegistration | undefined;
    let swScriptUrl = '/sw.js';
    let lastCheckAt = 0;
    let intervalId: number | undefined;
    let disposed = false;

    const checkForUpdate = async (force = false) => {
      if (disposed || !registrationRef) return;
      const now = Date.now();
      const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
      if (!force && !shouldCheckForSWUpdate(lastCheckAt, now, online)) {
        return;
      }
      if (!online) return;
      lastCheckAt = now;

      try {
        const res = await fetch(swScriptUrl, {
          cache: 'no-store',
          headers: { 'cache-control': 'no-cache' },
        });
        if (res.status === 200 && !disposed) {
          await registrationRef.update();
        }
      } catch {
        // Offline or transient network error — keep using cached app silently
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate(false);
      }
    };

    const handleOnline = () => {
      void checkForUpdate(true);
    };

    registerSW({
      immediate: true,
      onRegisteredSW(swUrl, registration) {
        if (disposed) return;
        swScriptUrl = swUrl;
        registrationRef = registration;
        lastCheckAt = Date.now();

        if (registration) {
          void registration.update().catch(() => {});
          intervalId = window.setInterval(() => {
            void checkForUpdate(false);
          }, UPDATE_POLL_INTERVAL_MS);
        }
      },
      onRegisterError() {
        // Ignore if browser environment blocks service workers
      },
    });

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('online', handleOnline);

    return () => {
      disposed = true;
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, []);
}
