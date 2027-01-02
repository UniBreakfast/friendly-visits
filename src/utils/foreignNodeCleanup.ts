export const APP_OWNED_ATTR = 'data-app-owned';
export const FOREIGN_CLEANUP_DELAY_MS = 20_000;

export interface BodyElementLike {
  tagName: string;
  id: string;
  getAttribute(name: string): string | null;
  remove(): void;
}

export interface BodyContainerLike {
  children: ArrayLike<BodyElementLike>;
}

/**
 * Returns true for direct children of <body> that belong to our app:
 * - #root container
 * - React portals or transient nodes explicitly marked with data-app-owned="true"
 * - App scripts loaded from the same origin (or root-relative path, excluding protocol-relative // URLs)
 */
export function isAppOwnedBodyElement(
  el: BodyElementLike,
  currentOrigin: string
): boolean {
  if (el.id === 'root') return true;
  if (el.getAttribute(APP_OWNED_ATTR) === 'true') return true;

  if (el.tagName.toUpperCase() === 'SCRIPT') {
    if (el.id && el.id.startsWith('vite-plugin-pwa')) return true;
    const rawSrc = el.getAttribute('src')?.trim() ?? '';
    if (!rawSrc) return false;
    if (rawSrc.startsWith('/') && !rawSrc.startsWith('//')) return true;
    if (currentOrigin) {
      try {
        return new URL(rawSrc, currentOrigin).origin === currentOrigin;
      } catch {
        return false;
      }
    }
  }

  return false;
}

/**
 * Safely removes foreign direct children of <body> using element.remove()
 * without touching #root, React state, or any app-owned portals/modals.
 */
export function removeForeignBodyElements(
  body: BodyContainerLike,
  currentOrigin: string
): number {
  const snapshot = Array.from(body.children);
  let removed = 0;
  for (const child of snapshot) {
    if (!isAppOwnedBodyElement(child, currentOrigin)) {
      child.remove();
      removed += 1;
    }
  }
  return removed;
}

/**
 * Schedules a one-time cleanup of foreign direct children from document.body
 * after delayMs (defaults to 20 seconds after startup).
 */
export function scheduleForeignBodyCleanup(
  delayMs: number = FOREIGN_CLEANUP_DELAY_MS
): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }
  const timerId = window.setTimeout(() => {
    removeForeignBodyElements(document.body, window.location.origin);
  }, delayMs);

  return () => {
    window.clearTimeout(timerId);
  };
}
