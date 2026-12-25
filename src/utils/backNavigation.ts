import React from 'react';

export interface BackHistoryState {
  __fvApp: true;
  __fvDepth: number;
}

export const EXIT_CONFIRM_WINDOW_MS = 2800;

interface BackHandlerEntry {
  id: number;
  onBack: () => void;
}

interface BackNavControllerOptions {
  onExitConfirmChange?: (visible: boolean) => void;
}

function getDepthFromState(state: unknown): number | null {
  if (state && typeof state === 'object' && '__fvApp' in state && '__fvDepth' in state) {
    const raw = (state as Partial<BackHistoryState>).__fvDepth;
    if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 0) {
      return Math.floor(raw);
    }
  }
  return null;
}

function buildState(depth: number): BackHistoryState {
  return { __fvApp: true, __fvDepth: depth };
}

class BackNavigationController {
  private stack: BackHandlerEntry[] = [];
  private nextId = 1;
  private initialized = false;
  private hasUserActivated = false;
  private currentDepth = 0;
  private ignoringPopCount = 0;
  private syncTimerId: number | null = null;
  private exitConfirmTimerId: number | null = null;
  private exitConfirmUntil = 0;
  private exitConfirmListeners = new Set<(visible: boolean) => void>();

  private handlePopState = (event: PopStateEvent) => {
    if (typeof window === 'undefined') return;

    if (this.ignoringPopCount > 0) {
      this.ignoringPopCount -= 1;
      const reportedDepth = getDepthFromState(event.state);
      this.currentDepth = reportedDepth ?? Math.max(0, this.currentDepth - 1);
      return;
    }

    const reportedDepth = getDepthFromState(event.state);
    this.currentDepth = reportedDepth ?? Math.max(0, this.currentDepth - 1);

    // Cancel any queued history trim so it never fights with a real user swipe
    this.clearSyncTimer();

    if (this.stack.length > 0) {
      this.clearExitConfirm();
      const top = this.stack.pop()!;
      top.onBack();
      this.scheduleSync();
      return;
    }

    // Root screen: first back swipe shows a confirmation toast, second exits cleanly
    const now = Date.now();
    if (now < this.exitConfirmUntil) {
      this.clearExitConfirm();
      // Exit immediately on the second back swipe instead of requiring a third
      window.history.back();
      return;
    }

    this.exitConfirmUntil = now + EXIT_CONFIRM_WINDOW_MS;
    this.notifyExitConfirm(true);
    if (this.exitConfirmTimerId !== null) {
      window.clearTimeout(this.exitConfirmTimerId);
    }
    this.exitConfirmTimerId = window.setTimeout(() => {
      this.clearExitConfirm();
    }, EXIT_CONFIRM_WINDOW_MS);

    // Re-push the guard entry so the next back swipe is caught
    if (this.hasUserActivated) {
      this.pushOneEntry();
    }
  };

  private handleFirstActivation = () => {
    if (this.hasUserActivated) return;
    this.hasUserActivated = true;
    this.removeActivationListeners();
    this.syncNow();
  };

  private removeActivationListeners() {
    if (typeof window === 'undefined') return;
    window.removeEventListener('pointerdown', this.handleFirstActivation, true);
    window.removeEventListener('keydown', this.handleFirstActivation, true);
  }

  public init(options: BackNavControllerOptions = {}): () => void {
    if (options.onExitConfirmChange) {
      this.exitConfirmListeners.add(options.onExitConfirmChange);
    }

    if (typeof window !== 'undefined' && !this.initialized) {
      this.initialized = true;
      const existingDepth = getDepthFromState(window.history.state);
      this.currentDepth = existingDepth ?? 0;

      // Normalize the base entry marker without adding a new history entry before user interaction
      if (existingDepth === null) {
        try {
          window.history.replaceState(buildState(0), '');
        } catch {
          // Ignore browsers/iframes that restrict history.replaceState
        }
      }

      window.addEventListener('popstate', this.handlePopState);
      window.addEventListener('pointerdown', this.handleFirstActivation, true);
      window.addEventListener('keydown', this.handleFirstActivation, true);
    }

    return () => {
      if (options.onExitConfirmChange) {
        this.exitConfirmListeners.delete(options.onExitConfirmChange);
      }
    };
  }

  public register(onBack: () => void): () => void {
    const entry: BackHandlerEntry = { id: this.nextId++, onBack };
    this.stack.push(entry);
    this.clearExitConfirm();
    // Push synchronously while the opening user gesture is still active on Chrome Android
    this.syncPushOnly();
    return () => {
      const idx = this.stack.findIndex((item) => item.id === entry.id);
      if (idx !== -1) {
        this.stack.splice(idx, 1);
      }
      this.scheduleSync();
    };
  }

  private getDesiredDepth(): number {
    if (!this.hasUserActivated) return 0;
    // 1 root exit-guard entry + 1 entry per open navigable layer
    return 1 + this.stack.length;
  }

  private pushOneEntry() {
    if (typeof window === 'undefined') return;
    try {
      const nextDepth = this.currentDepth + 1;
      window.history.pushState(buildState(nextDepth), '');
      this.currentDepth = nextDepth;
    } catch {
      // Ignore browsers/iframes that restrict history.pushState
    }
  }

  private syncPushOnly() {
    if (typeof window === 'undefined' || !this.hasUserActivated) return;
    this.clearSyncTimer();
    const desired = this.getDesiredDepth();
    while (this.currentDepth < desired) {
      this.pushOneEntry();
    }
  }

  private scheduleSync() {
    if (typeof window === 'undefined') return;
    this.clearSyncTimer();
    // Defer trim by one macrotask so React StrictMode double-mounts and
    // back-to-back modal transitions coalesce into a single history adjustment.
    this.syncTimerId = window.setTimeout(() => {
      this.syncTimerId = null;
      this.syncNow();
    }, 0);
  }

  private syncNow() {
    if (typeof window === 'undefined' || !this.hasUserActivated) return;
    const desired = this.getDesiredDepth();
    if (this.currentDepth < desired) {
      while (this.currentDepth < desired) {
        this.pushOneEntry();
      }
      return;
    }
    if (this.currentDepth > desired) {
      const delta = this.currentDepth - desired;
      this.ignoringPopCount += 1;
      this.currentDepth = desired;
      try {
        window.history.go(-delta);
      } catch {
        this.ignoringPopCount = Math.max(0, this.ignoringPopCount - 1);
      }
    }
  }

  private clearSyncTimer() {
    if (this.syncTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.syncTimerId);
      this.syncTimerId = null;
    }
  }

  private clearExitConfirm() {
    this.exitConfirmUntil = 0;
    if (this.exitConfirmTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.exitConfirmTimerId);
      this.exitConfirmTimerId = null;
    }
    this.notifyExitConfirm(false);
  }

  private notifyExitConfirm(visible: boolean) {
    this.exitConfirmListeners.forEach((listener) => listener(visible));
  }
}

export const backNavigation = new BackNavigationController();

/**
 * Registers a LIFO back-button/swipe handler while `active` is true.
 * Layers opened most recently are popped first on Android edge-swipe back.
 */
export function useBackHandler(active: boolean, onBack: () => void): void {
  const onBackRef = React.useRef(onBack);
  onBackRef.current = onBack;

  React.useEffect(() => {
    if (!active) return;
    return backNavigation.register(() => onBackRef.current());
  }, [active]);
}

/**
 * Initializes global history coordination and returns whether the root
 * double-back exit confirmation toast should be displayed.
 */
export function useBackNavigationRoot(): boolean {
  const [showExitToast, setShowExitToast] = React.useState(false);

  React.useEffect(() => {
    return backNavigation.init({
      onExitConfirmChange: setShowExitToast,
    });
  }, []);

  return showExitToast;
}
