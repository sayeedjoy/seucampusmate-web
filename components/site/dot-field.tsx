'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

const GAP = 22;
const RADIUS = 130;
const REST = 0.17;
const HOVER = 0.28;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Soft field of dots that fades out from the centre and swells around the cursor. */
export function DotField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    const stop = new AbortController();
    let W = 0,
      H = 0,
      mx = 0,
      my = 0,
      sx = 0,
      sy = 0,
      glow = 0,
      glowTo = 0,
      raf = 0,
      visible = false;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (let y = ((H % GAP) + GAP) / 2; y < H; y += GAP) {
        for (let x = ((W % GAP) + GAP) / 2; x < W; x += GAP) {
          const edge = 1 - smooth(0.35, 1, Math.hypot((x / W - 0.5) / 0.62, (y / H - 0.5) / 0.58));
          const k = glow
            ? glow * Math.exp(-((x - sx) ** 2 + (y - sy) ** 2) / (2 * RADIUS * RADIUS))
            : 0;
          const a = Math.max(edge * REST, k * HOVER);
          if (a < 0.01) continue;
          ctx.fillStyle = `rgba(${11 + 20 * k},${31 + 123 * k},${27 + 95 * k},${a})`;
          ctx.beginPath();
          ctx.arc(x, y, 1.1 + k * 1.3, 0, 6.2832);
          ctx.fill();
        }
      }
    };
    const tick = () => {
      sx += (mx - sx) * 0.2;
      sy += (my - sy) * 0.2;
      glow += (glowTo - glow) * 0.1;
      draw();
      const busy = Math.abs(glowTo - glow) > 0.005 || Math.abs(mx - sx) + Math.abs(my - sy) > 0.5;
      raf = busy && visible ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => (raf ||= requestAnimationFrame(tick));
    const still = window.matchMedia('(prefers-reduced-motion: reduce), (hover: none)').matches;
    if (!still) {
      window.addEventListener(
        'pointermove',
        (e) => {
          if (!visible) return;
          const b = c.getBoundingClientRect();
          const inside =
            e.clientX >= b.left &&
            e.clientX <= b.right &&
            e.clientY >= b.top &&
            e.clientY <= b.bottom;
          if (inside) {
            mx = e.clientX - b.left;
            my = e.clientY - b.top;
            if (!glowTo) [sx, sy] = [mx, my];
            glowTo = 1;
            wake();
          } else if (glowTo) {
            glowTo = 0;
            wake();
          }
        },
        { passive: true, signal: stop.signal },
      );
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);
    const ro = new ResizeObserver(() => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = c.clientWidth;
      H = c.clientHeight;
      c.width = W * d;
      c.height = H * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      draw();
    });
    ro.observe(c);
    return () => {
      stop.abort();
      io.disconnect();
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 size-full', className)}
    />
  );
}
