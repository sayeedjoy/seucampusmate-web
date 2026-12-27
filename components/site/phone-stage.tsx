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
      let started = false;
      const load = () => {
        if (started || run.signal.aborted) return;
        started = true;
        import('./pocket-scene')
          .then((m) => m.startPocketScene(run.signal, () => root.classList.add('pocket-3d'), lost))
          .catch(() => {
            if (!run.signal.aborted) lost();
          });
      };
      // The flat phone is already painted; upgrade to 3D on first interaction so initial load stays responsive.
      const onInteract = () => load();
      for (const evt of ['scroll', 'pointerdown', 'touchstart', 'keydown'] as const) {
        window.addEventListener(evt, onInteract, { once: true, passive: true, signal: run.signal });
      }
    };
    const sync = () => {
      if (wide.matches) stopPocket();
      else startPocket();
      if (!wide.matches) {
        stop?.abort();
        stop = null;
        setReady(false);
        root.classList.remove('stage-3d');
        return;
      }
      if (stop || !canvas.current) return;
      const run = (stop = new AbortController());
      let started = false;
      const boot = () => {
        if (started || run.signal.aborted || !canvas.current) return;
        started = true;
        import('./phone-scene')
          .then((m) =>
            m.startPhoneScene(canvas.current!, run.signal, () => {
              setReady(true);
              root.classList.add('stage-3d');
            }),
          )
          .catch(() => {
            if (run.signal.aborted) return;
            root.classList.add('no-3d');
            window.dispatchEvent(new Event('resize')); // the ring section re-measures for flat phones
          });
      };
      // The flat hero phone is already painted; upgrade to the interactive 3D scene on first interaction.
      for (const evt of ['pointermove', 'scroll', 'wheel', 'pointerdown', 'keydown', 'touchstart'] as const) {
        window.addEventListener(evt, boot, { once: true, passive: true, signal: run.signal });
      }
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
      root.classList.remove('no-3d', 'stage-3d');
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
