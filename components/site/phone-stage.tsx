'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * The 3D phone. On wide screens it travels down the home page, and `html.no-3d` brings the flat
 * phones back if it can't run. Narrow screens get a lighter scene in the hero, ring and closing
 * sections (`html.pocket-3d` while it runs); reduced motion and data saver keep the flat phones.
 */
export function PhoneStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const wide = window.matchMedia('(min-width: 75rem)');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: AbortController | null = null;
    let pocket: AbortController | null = null;
    const stopPocket = () => {
      pocket?.abort();
      pocket = null;
      root.classList.remove('pocket-3d');
    };
    const startPocket = () => {
      const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
      if (pocket || still.matches || connection?.saveData) return;
      const run = (pocket = new AbortController());
      const lost = () => {
        // stays stopped until the page loads again, so a struggling phone is not asked twice
        run.abort();
        root.classList.remove('pocket-3d');
      };
      const load = () => {
        if (run.signal.aborted) return;
        import('./pocket-scene')
          .then((m) => m.startPocketScene(run.signal, () => root.classList.add('pocket-3d'), lost))
          .catch(() => {
            if (!run.signal.aborted) lost();
          });
      };
      // the flat phone is already showing, so let the page finish loading first
      if (document.readyState === 'complete') load();
      else window.addEventListener('load', load, { once: true, signal: run.signal });
    };
    const sync = () => {
      if (wide.matches) stopPocket();
      else startPocket();
      if (!wide.matches) {
        stop?.abort();
        stop = null;
        setReady(false);
        return;
      }
      if (stop || !canvas.current) return;
      const run = (stop = new AbortController());
      import('./phone-scene')
        .then((m) => m.startPhoneScene(canvas.current!, run.signal, () => setReady(true)))
        .catch(() => {
          if (run.signal.aborted) return;
          root.classList.add('no-3d');
          window.dispatchEvent(new Event('resize')); // the ring section re-measures for flat phones
        });
    };
    sync();
    wide.addEventListener('change', sync);
    const onStill = () => {
      if (still.matches) stopPocket();
      else sync();
    };
    still.addEventListener('change', onStill);
    return () => {
      wide.removeEventListener('change', sync);
      still.removeEventListener('change', onStill);
      stop?.abort();
      stopPocket();
      root.classList.remove('no-3d');
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={cn(
        'pointer-events-none fixed inset-0 z-[5] hidden h-full w-full transition-opacity duration-500 ease-out desk:block [.no-3d_&]:hidden',
        !ready && 'opacity-0',
      )}
    />
  );
}
