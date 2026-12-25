import { useCallback, useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

declare const __APP_BUILD_ID__: string;

const UPDATE_POLL_INTERVAL_MS = 15 * 60 * 1000;
const MIN_UPDATE_CHECK_GAP_MS = 60 * 1000;
const BUILD_ID_STORAGE_KEY = 'zviryata_app_build_id_v1';
const JUST_UPDATED_SESSION_KEY = 'zviryata_pwa_just_updated_v1';

export function shouldCheckForSWUpdate(
  lastCheckedAt: number,
  now: number,
  isOnline: boolean,
  minGapMs = MIN_UPDATE_CHECK_GAP_MS
): boolean {
  if (!isOnline) return false;
  return now - lastCheckedAt >= minGapMs;
}

export function evaluateAppBuildUpdate(
  storedBuildId: string | null,
  currentBuildId: string
): { updated: boolean; nextBuildId: string | null } {
  if (!currentBuildId || currentBuildId === 'dev') {
    return { updated: false, nextBuildId: storedBuildId };
  }
  if (!storedBuildId) {
    return { updated: false, nextBuildId: currentBuildId };
  }
  if (storedBuildId !== currentBuildId) {
    return { updated: true, nextBuildId: currentBuildId };
  }
  return { updated: false, nextBuildId: storedBuildId };
}

export function shouldShowControllerChangeUpdate(
  hadControllerAtBoot: boolean,
  alreadyShown: boolean
): boolean {
  return hadControllerAtBoot && !alreadyShown;
}

function getCurrentBuildId(): string {
  return typeof __APP_BUILD_ID__ !== 'undefined' ? __APP_BUILD_ID__ : 'dev';
}

export interface PWAUpdatesState {
  updateNoticeVisible: boolean;
  dismissUpdateNotice: () => void;
}

export function usePWAUpdates(): PWAUpdatesState {
  const [updateNoticeVisible, setUpdateNoticeVisible] = useState(false);
  const shownRef = useRef(false);

  const dismissUpdateNotice = useCallback(() => {
    setUpdateNoticeVisible(false);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const showNoticeOnce = () => {
      if (shownRef.current) return;
      shownRef.current = true;
      setUpdateNoticeVisible(true);
    };

    // 1. Check session flag (set right before a live SW reload)
    try {
      if (window.sessionStorage.getItem(JUST_UPDATED_SESSION_KEY) === '1') {
        window.sessionStorage.removeItem(JUST_UPDATED_SESSION_KEY);
        showNoticeOnce();
      }
    } catch {
      // Ignore storage access errors
    }

    // 2. Compare production build ID against localStorage (catches silent updates while closed)
    try {
      const currentBuildId = getCurrentBuildId();
      const storedBuildId = window.localStorage.getItem(BUILD_ID_STORAGE_KEY);
      const { updated, nextBuildId } = evaluateAppBuildUpdate(storedBuildId, currentBuildId);
      if (nextBuildId && nextBuildId !== storedBuildId) {
        window.localStorage.setItem(BUILD_ID_STORAGE_KEY, nextBuildId);
      }
      if (updated) {
        showNoticeOnce();
      }
    } catch {
      // Ignore storage access errors
    }

    if (!('serviceWorker' in navigator)) {
      return;
    }

    const hadControllerAtBoot = Boolean(navigator.serviceWorker.controller);
    let registrationRef: ServiceWorkerRegistration | undefined;
    let swScriptUrl = '/sw.js';
    let lastCheckAt = 0;
    let intervalId: number | undefined;
    let disposed = false;

    const handleControllerChange = () => {
      if (disposed) return;
      if (!shouldShowControllerChangeUpdate(hadControllerAtBoot, shownRef.current)) {
        return;
      }
      try {
        window.sessionStorage.setItem(JUST_UPDATED_SESSION_KEY, '1');
      } catch {
        // Ignore storage access errors
      }
      showNoticeOnce();
    };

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

    navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);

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
      navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  return { updateNoticeVisible, dismissUpdateNotice };
}
