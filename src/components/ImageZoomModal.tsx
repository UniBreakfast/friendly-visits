import React from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { getMemoryIdByImageUrl } from '../game/puzzles';
import { useBackHandler } from '../utils/backNavigation';
import { soundEngine } from '../utils/sound';
import { useRecordMemoryShown } from './MemoryTrackerContext';

export interface ZoomPreviewData {
  title: string;
  subtitle?: string;
  imageUrl?: string;
  alt: string;
  locked?: boolean;
  fallbackSvg?: React.ReactNode;
  softBgHex?: string;
  isPortrait?: boolean;
  isLarge?: boolean;
}

interface ImageZoomContextValue {
  openPreview: (data: ZoomPreviewData, options?: { fromLongPress?: boolean }) => void;
  closePreview: () => void;
  markPointerReleaseSuppress: () => void;
}

const ImageZoomContext = React.createContext<ImageZoomContextValue | null>(null);

const LONG_PRESS_MS = 400;
const MOVE_CANCEL_PX = 10;

export function ImageZoomProvider({ children }: { children: React.ReactNode }) {
  const [preview, setPreview] = React.useState<ZoomPreviewData | null>(null);
  const openedAtRef = React.useRef<number>(0);
  const suppressClickUntilRef = React.useRef<number>(0);
  const suppressContextUntilRef = React.useRef<number>(0);

  useRecordMemoryShown(
    preview && !preview.locked && preview.imageUrl
      ? getMemoryIdByImageUrl(preview.imageUrl)
      : null
  );

  const openPreview = React.useCallback(
    (data: ZoomPreviewData, options: { fromLongPress?: boolean } = {}) => {
      const now = performance.now();
      openedAtRef.current = now;
      if (options.fromLongPress) {
        suppressClickUntilRef.current = now + 1200;
        suppressContextUntilRef.current = now + 1500;
      }
      soundEngine.playPop();
      setPreview(data);
    },
    []
  );

  const closePreview = React.useCallback(() => {
    setPreview(null);
  }, []);

  useBackHandler(preview !== null, closePreview);

  const markPointerReleaseSuppress = React.useCallback(() => {
    const now = performance.now();
    suppressClickUntilRef.current = now + 350;
    suppressContextUntilRef.current = Math.max(suppressContextUntilRef.current, now + 400);
  }, []);

  // Swallow the synthetic click emitted when lifting a finger/mouse after long-press
  // and prevent browser context menu on non-enlarged images / during long-press hold.
  React.useEffect(() => {
    const onCaptureClick = (e: MouseEvent) => {
      if (performance.now() < suppressClickUntilRef.current) {
        e.preventDefault();
        e.stopPropagation();
        suppressClickUntilRef.current = 0;
      }
    };
    const onCaptureContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isEnlargedImg = target?.closest('[data-zoom-enlarged="true"]') !== null;
      if (isEnlargedImg && performance.now() > suppressContextUntilRef.current) {
        return;
      }
      const shouldSuppress =
        performance.now() < suppressContextUntilRef.current ||
        target?.closest('[data-zoomable="true"], [data-zoom-modal="true"], img') !== null;
      if (shouldSuppress) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('click', onCaptureClick, { capture: true });
    window.addEventListener('contextmenu', onCaptureContextMenu, { capture: true });
    return () => {
      window.removeEventListener('click', onCaptureClick, { capture: true });
      window.removeEventListener('contextmenu', onCaptureContextMenu, { capture: true });
    };
  }, []);

  const previewRef = React.useRef<ZoomPreviewData | null>(null);
  previewRef.current = preview;

  // Escape key closes zoomed image before triggering StoryReaderModal, pause, or other modals
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && previewRef.current) {
        e.preventDefault();
        e.stopImmediatePropagation();
        closePreview();
      }
    };
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [closePreview]);

  const contextValue = React.useMemo(
    () => ({ openPreview, closePreview, markPointerReleaseSuppress }),
    [openPreview, closePreview, markPointerReleaseSuppress]
  );

  const zoomModal = preview ? (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Збільшений малюнок: ${preview.title}`}
      data-zoom-modal="true"
      data-zoom-variant={preview.isLarge ? 'large' : 'standard'}
      data-app-owned="true"
      onClick={(e) => {
        if (e.target === e.currentTarget && performance.now() > openedAtRef.current + 320) {
          closePreview();
        }
      }}
      className={`fixed inset-0 z-[120] flex items-center justify-center bg-[#3B281E]/65 backdrop-blur-xs ${
        preview.isLarge ? 'p-1.5 sm:p-2.5' : 'p-4 sm:p-6'
      }`}
    >
      {preview.isLarge ? (
        <div className="relative w-fit max-w-[97vw] max-h-[96vh] rounded-2xl sm:rounded-3xl bg-[#FFF9EE] border-3 sm:border-4 border-[#3B281E] shadow-2xl p-1.5 sm:p-2 flex flex-col items-center gap-1.5 animate-pop-celebrate">
          <button
            type="button"
            onClick={closePreview}
            aria-label="Закрити збільшений малюнок"
            className="absolute top-2.5 right-2.5 z-10 w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white/95 border-2 border-[#3B281E]/30 flex items-center justify-center text-[#3B281E] hover:bg-[#FCEEE9] cursor-pointer shadow-sm"
          >
            <X className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          <div
            className="rounded-xl sm:rounded-2xl overflow-hidden border-2 border-[#3B281E]/12 flex items-center justify-center"
            style={{ backgroundColor: preview.softBgHex ?? '#FDF4E3' }}
          >
            {preview.imageUrl ? (
              <img
                src={preview.imageUrl}
                alt={preview.alt}
                data-zoom-enlarged="true"
                referrerPolicy="no-referrer"
                className={`block w-auto h-auto max-w-[calc(97vw-1.5rem)] max-h-[calc(96vh-5.25rem)] object-contain ${
                  preview.locked ? 'grayscale opacity-55 contrast-75' : ''
                }`}
              />
            ) : (
              <div
                className={`w-[min(86vw,34rem)] h-[min(70vh,28rem)] flex items-center justify-center ${
                  preview.locked ? 'grayscale opacity-55' : ''
                }`}
              >
                {preview.fallbackSvg}
              </div>
            )}
          </div>

          <div className="text-center px-2 pb-0.5 max-w-[calc(97vw-2rem)]">
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#3B281E] leading-snug">
              {preview.title}
            </h3>
            {preview.subtitle && (
              <p className="text-xs sm:text-sm font-bold text-[#6E5849] mt-0.5 leading-snug">
                {preview.subtitle}
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="relative w-full max-w-md sm:max-w-lg rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] shadow-2xl p-5 sm:p-6 flex flex-col items-center gap-4 animate-pop-celebrate">
          <button
            type="button"
            onClick={closePreview}
            aria-label="Закрити збільшений малюнок"
            className="absolute top-3.5 right-3.5 w-11 h-11 rounded-xl bg-white border-2 border-[#3B281E]/25 flex items-center justify-center text-[#3B281E] hover:bg-[#FCEEE9] cursor-pointer shadow-xs"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className={`w-full max-w-[23.75rem] aspect-square rounded-3xl overflow-hidden border-3 border-[#3B281E]/15 flex items-center justify-center p-3 ${
              preview.isPortrait ? 'rounded-full border-4 border-white shadow-md' : ''
            }`}
            style={{ backgroundColor: preview.softBgHex ?? '#FDF4E3' }}
          >
            {preview.imageUrl ? (
              <img
                src={preview.imageUrl}
                alt={preview.alt}
                data-zoom-enlarged="true"
                referrerPolicy="no-referrer"
                className={`w-full h-full ${
                  preview.isPortrait ? 'object-cover rounded-full' : 'object-contain rounded-2xl'
                } ${preview.locked ? 'grayscale opacity-55 contrast-75' : ''}`}
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center ${preview.locked ? 'grayscale opacity-55' : ''}`}>
                {preview.fallbackSvg}
              </div>
            )}
          </div>

          <div className="text-center px-2">
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#3B281E]">
              {preview.title}
            </h3>
            {preview.subtitle && (
              <p className="text-base font-bold text-[#6E5849] mt-1">{preview.subtitle}</p>
            )}
          </div>
        </div>
      )}
    </div>
  ) : null;

  return (
    <ImageZoomContext.Provider value={contextValue}>
      {children}
      {zoomModal && (typeof document !== 'undefined' ? createPortal(zoomModal, document.body) : zoomModal)}
    </ImageZoomContext.Provider>
  );
}

export function useLongPressZoom(
  data: ZoomPreviewData,
  options: { disableShortTap?: boolean } = {}
) {
  const ctx = React.useContext(ImageZoomContext);
  const timerRef = React.useRef<number | null>(null);
  const startPosRef = React.useRef<{ x: number; y: number } | null>(null);
  const triggeredRef = React.useRef(false);

  const clearTimer = React.useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearTimer, [clearTimer]);

  if (!ctx) {
    return {};
  }

  return {
    onPointerDown: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.stopPropagation();
      clearTimer();
      triggeredRef.current = false;
      startPosRef.current = { x: e.clientX, y: e.clientY };

      timerRef.current = window.setTimeout(() => {
        timerRef.current = null;
        triggeredRef.current = true;
        ctx.openPreview(data, { fromLongPress: true });
      }, LONG_PRESS_MS);
    },
    onPointerMove: (e: React.PointerEvent) => {
      if (!startPosRef.current || timerRef.current === null) return;
      const dx = e.clientX - startPosRef.current.x;
      const dy = e.clientY - startPosRef.current.y;
      if (Math.hypot(dx, dy) > MOVE_CANCEL_PX) {
        clearTimer();
      }
    },
    onPointerUp: () => {
      clearTimer();
      startPosRef.current = null;
      if (triggeredRef.current) {
        ctx.markPointerReleaseSuppress();
        triggeredRef.current = false;
      }
    },
    onPointerCancel: () => {
      clearTimer();
      startPosRef.current = null;
      triggeredRef.current = false;
    },
    onPointerLeave: () => {
      clearTimer();
      startPosRef.current = null;
      if (triggeredRef.current) {
        ctx.markPointerReleaseSuppress();
        triggeredRef.current = false;
      }
    },
    ...(options.disableShortTap
      ? {}
      : {
          onClick: (e: React.MouseEvent) => {
            if (e.currentTarget.closest('button, a, [role="button"], [data-no-tap-zoom="true"]')) {
              return;
            }
            e.stopPropagation();
            ctx.openPreview(data, { fromLongPress: false });
          },
        }),
    onContextMenu: (e: React.MouseEvent) => {
      e.preventDefault();
    },
  };
}

export function useImageZoom() {
  const ctx = React.useContext(ImageZoomContext);
  const openZoom = React.useCallback(
    (data: ZoomPreviewData) => {
      ctx?.openPreview(data, { fromLongPress: false });
    },
    [ctx]
  );
  return { openZoom };
}
