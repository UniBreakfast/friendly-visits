import { useCallback, useEffect, useState } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function isStandaloneDisplayMode(): boolean {
  if (typeof window === 'undefined') return false;
  const mediaStandalone =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(display-mode: standalone)').matches;
  const iosStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return mediaStandalone || iosStandalone;
}

export function isIOSUserAgent(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}

interface PWAInstallSnapshot {
  deferredPrompt: BeforeInstallPromptEvent | null;
  isInstalled: boolean;
}

let snapshot: PWAInstallSnapshot = {
  deferredPrompt: null,
  isInstalled: false,
};

const listeners = new Set<() => void>();
let globalListenersAttached = false;

function notifyListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function ensureGlobalListeners() {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;

  snapshot = {
    ...snapshot,
    isInstalled: isStandaloneDisplayMode(),
  };

  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    snapshot = {
      deferredPrompt: e as BeforeInstallPromptEvent,
      isInstalled: isStandaloneDisplayMode(),
    };
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    snapshot = {
      deferredPrompt: null,
      isInstalled: true,
    };
    notifyListeners();
  });

  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(display-mode: standalone)')
      : null;
  mediaQuery?.addEventListener?.('change', () => {
    snapshot = {
      ...snapshot,
      isInstalled: isStandaloneDisplayMode(),
    };
    notifyListeners();
  });
}

if (typeof window !== 'undefined') {
  ensureGlobalListeners();
}

export function usePWAInstall() {
  ensureGlobalListeners();

  const [state, setState] = useState<PWAInstallSnapshot>(() => ({
    deferredPrompt: snapshot.deferredPrompt,
    isInstalled: isStandaloneDisplayMode() || snapshot.isInstalled,
  }));

  const isIOS =
    typeof window !== 'undefined' ? isIOSUserAgent(window.navigator.userAgent) : false;

  useEffect(() => {
    ensureGlobalListeners();
    const sync = () => {
      setState({
        deferredPrompt: snapshot.deferredPrompt,
        isInstalled: isStandaloneDisplayMode() || snapshot.isInstalled,
      });
    };
    sync();
    listeners.add(sync);
    return () => {
      listeners.delete(sync);
    };
  }, []);

  const install = useCallback(async (): Promise<boolean> => {
    const promptEvent = snapshot.deferredPrompt;
    if (!promptEvent) return false;
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      snapshot = {
        deferredPrompt: null,
        isInstalled: true,
      };
      notifyListeners();
      return true;
    }
    snapshot = {
      ...snapshot,
      deferredPrompt: null,
    };
    notifyListeners();
    return false;
  }, []);

  return {
    isInstallable: state.deferredPrompt !== null && !state.isInstalled,
    isInstalled: state.isInstalled,
    isIOS,
    install,
  };
}
