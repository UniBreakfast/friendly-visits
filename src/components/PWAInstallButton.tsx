import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, Smartphone, WifiOff, X } from 'lucide-react';
import { usePWAInstall } from '../utils/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'toolbar' | 'modal';
}

export function PWAInstallButton({ variant = 'toolbar' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const toolbarClass =
    'flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFF9EE]/95 border-2 border-[#3B281E]/20 text-[#3B281E] font-bold text-sm shadow-sm hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2D6A4F] transition-transform active:scale-95 cursor-pointer whitespace-nowrap';

  const modalClass =
    'w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-2xl bg-[#FDF4E3] hover:bg-[#FCEACA] text-[#3B281E] font-extrabold text-base border-2 border-[#E9961A]/60 cursor-pointer whitespace-nowrap';

  if (isInstallable) {
    return (
      <button
        type="button"
        data-testid="pwa-install-button"
        onClick={() => {
          void install();
        }}
        className={variant === 'modal' ? modalClass : toolbarClass}
      >
        <Download className="w-4 h-4 text-[#2D6A4F]" />
        <span>Встановити гру</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          data-testid="pwa-ios-install-button"
          onClick={() => setShowIOSGuide(true)}
          className={variant === 'modal' ? modalClass : toolbarClass}
        >
          <Smartphone className="w-4 h-4 text-[#2D6A4F]" />
          <span>На екран iPhone</span>
        </button>

        {showIOSGuide &&
          typeof document !== 'undefined' &&
          createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              data-app-owned="true"
              className="fixed inset-0 z-[100] flex items-center justify-center bg-[#3B281E]/55 p-4"
            >
              <div className="w-full max-w-sm rounded-3xl bg-[#FFF9EE] border-4 border-[#3B281E] p-6 shadow-xl flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 id="ios-install-title" className="font-display text-2xl font-bold text-[#3B281E]">
                    Додати на екран
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowIOSGuide(false)}
                    aria-label="Закрити"
                    className="w-9 h-9 rounded-full bg-white border border-[#3B281E]/20 flex items-center justify-center text-[#3B281E] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <ol className="flex flex-col gap-2.5 text-base font-bold text-[#5D473A] leading-relaxed">
                  <li className="flex items-center gap-2">
                    <span>1. Натисни кнопку</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-[#3B281E]/20 text-[#2D6A4F]">
                      <Share className="w-4 h-4" /> Поділитися
                    </span>
                  </li>
                  <li>
                    2. Обери <strong>«На початковий екран»</strong> та натисни{' '}
                    <strong>«Додати»</strong>.
                  </li>
                </ol>

                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="w-full py-3 rounded-2xl bg-[#2D6A4F] hover:bg-[#23563F] text-white font-display font-bold text-lg border-b-4 border-[#1B4332] cursor-pointer"
                >
                  Зрозуміло
                </button>
              </div>
            </div>,
            document.body
          )}
      </>
    );
  }

  return null;
}

const OFFLINE_NOTICE_AUTO_HIDE_MS = 5000;

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [dismissed, setDismissed] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setDismissed(false);
    };
    const handleOffline = () => {
      setIsOnline(false);
      setDismissed(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    if (isOnline || dismissed) return;
    const timer = window.setTimeout(() => {
      setDismissed(true);
    }, OFFLINE_NOTICE_AUTO_HIDE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [isOnline, dismissed]);

  if (isOnline || dismissed) return null;

  return (
    <div
      role="status"
      data-testid="offline-indicator"
      className="fixed bottom-4 left-4 z-[80] flex items-center gap-2 rounded-2xl bg-[#3B281E] text-[#FFF9EE] pl-4 pr-2 py-2 text-sm font-bold shadow-lg border-2 border-[#E9961A]"
    >
      <WifiOff className="w-4 h-4 text-[#F7C234] shrink-0" />
      <span>Без інтернету — гра працює офлайн</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Сховати повідомлення про офлайн-режим"
        className="w-7 h-7 rounded-xl hover:bg-white/15 flex items-center justify-center text-[#FFF9EE] cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
