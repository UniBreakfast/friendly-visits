import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {isStandaloneDisplayMode} from './utils/usePWAInstall.ts';
import {scheduleForeignBodyCleanup} from './utils/foreignNodeCleanup.ts';
import './index.css';

if (typeof window !== 'undefined' && isStandaloneDisplayMode()) {
  document.documentElement.classList.add('is-pwa-standalone');
  document.body.classList.add('is-pwa-standalone');

  let startX = 0;
  let startY = 0;

  const hasScrollableAncestorAboveTop = (target: EventTarget | null): boolean => {
    let el = target instanceof HTMLElement ? target : null;
    while (el && el !== document.body && el !== document.documentElement) {
      if (el.scrollTop > 0) return true;
      el = el.parentElement;
    }
    return false;
  };

  window.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 1) {
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
      }
    },
    {passive: true}
  );

  window.addEventListener(
    'touchmove',
    (e) => {
      if (!e.cancelable || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - startX;
      const dy = e.touches[0].clientY - startY;
      const isPullDown = dy > 0 && Math.abs(dy) > Math.abs(dx);
      if (isPullDown && window.scrollY <= 0 && !hasScrollableAncestorAboveTop(e.target)) {
        e.preventDefault();
      }
    },
    {passive: false}
  );
}

createRoot(document.getElementById('root')!).render(<App />);
scheduleForeignBodyCleanup();
