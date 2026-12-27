'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * The 3D phone that travels down the home page on wide screens. It fades in once it can draw.
 * Narrow screens never download it, and `html.no-3d` brings the flat phones back if it can't run.
 */
export function PhoneStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const wide = window.matchMedia('(min-width: 75rem)');
    let stop: AbortController | null = null;
    const sync = () => {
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
    return () => {
      wide.removeEventListener('change', sync);
      stop?.abort();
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
