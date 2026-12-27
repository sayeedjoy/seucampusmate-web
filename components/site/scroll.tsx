'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const isWide = () => window.matchMedia('(min-width: 75rem)').matches;
/** True where the 3D phone is not running and flat phones take its place. */
const isFlat = () => !isWide() || document.documentElement.classList.contains('no-3d');
/** How far a tall section has been scrolled through while its stage is pinned. */
const pinned = (section: HTMLElement, view = window.innerHeight) => {
  const r = section.getBoundingClientRect();
  return clamp(-r.top / Math.max(1, r.height - view));
};

/** Runs `step` once per frame while the page scrolls or resizes. */
function useScrollFrame<T extends HTMLElement>(step: (el: T) => void) {
  const ref = useRef<T>(null);
  const latest = useRef(step);
  useEffect(() => {
    latest.current = step;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const run = () => {
      raf = 0;
      latest.current(el);
    };
    const queue = () => (raf ||= requestAnimationFrame(run));
    queue();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);
  return ref;
}

/** Sticky card that eases back as the next one (`nextId`) covers it. */
export function StackShrink({ nextId, children }: { nextId: string; children: ReactNode }) {
  const ref = useScrollFrame<HTMLDivElement>((el) => {
    const next = document.getElementById(nextId);
    // cards only stack where they are sticky, which needs a screen tall enough to hold one
    if (!next || getComputedStyle(next).position !== 'sticky') {
      el.style.transform = '';
      return;
    }
    const stick = parseFloat(getComputedStyle(next).top) || 0;
    const k = clamp(1 - (next.getBoundingClientRect().top - stick) / (window.innerHeight * 0.7));
    el.style.transform = `scale(${1 - k * 0.06})`;
  });
  return (
    <div ref={ref} className="h-full origin-[50%_0%]">
      {children}
    </div>
  );
}

/** Row of cards that travels sideways while its section is pinned. */
export function MovesTrack({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useScrollFrame<HTMLDivElement>((el) => {
    if (!isWide()) {
      el.style.transform = el.style.paddingLeft = '';
      return;
    }
    const col = Math.min(1200, document.documentElement.clientWidth);
    const left = Math.max(28, (document.documentElement.clientWidth - 1200) / 2 + 28);
    el.style.paddingLeft = `${left}px`;
    const last = el.lastElementChild as HTMLElement;
    const max = Math.max(0, last.offsetLeft + last.offsetWidth - (left + (col - 56) * 0.64));
    el.style.transform = `translate3d(${-clamp(pinned(el.closest<HTMLElement>('#moves')!) / 0.88) * max}px,0,0)`;
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Ring title: fades in once the six phones have opened up. */
export function RingTitle({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useScrollFrame<HTMLDivElement>((el) => {
    const section = el.closest<HTMLElement>('#ring')!;
    const pocket = !isWide() && document.documentElement.classList.contains('pocket-3d');
    const o = pocket
      ? smooth(0.58, 0.76, pinned(section, el.parentElement!.offsetHeight))
      : isFlat()
        ? 1
        : smooth(0.32, 0.48, pinned(section));
    el.style.opacity = String(o);
    el.style.transform = o < 1 ? `scale(${0.92 + 0.08 * o})` : '';
  });
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/** Flat phone that turns to face you as it scrolls in. Only narrow screens show it. */
export function PhoneTurn({ from = 1, children }: { from?: 1 | -1; children: ReactNode }) {
  const ref = useScrollFrame<HTMLDivElement>((el) => {
    if (!isFlat() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.transform = '';
      return;
    }
    // measured on the parent, which does not turn
    const r = el.parentElement!.getBoundingClientRect();
    if (!r.height || r.top > window.innerHeight * 1.2 || r.bottom < -200) return;
    const k = 1 - smooth(0, 0.75, (window.innerHeight - r.top) / window.innerHeight);
    el.style.transform = k
      ? `perspective(900px) rotateY(${from * 42 * k}deg) rotateX(${10 * k}deg) scale(${1 - 0.1 * k})`
      : '';
  });
  return <div ref={ref}>{children}</div>;
}

/** Flat phones that slide past while the ring section is pinned. */
export function PhoneLane({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useScrollFrame<HTMLDivElement>((el) => {
    const section = el.closest<HTMLElement>('#ring')!;
    if (!isFlat()) {
      section.style.height = '';
      return;
    }
    const over = Math.max(0, el.scrollWidth - document.documentElement.clientWidth);
    // the stage keeps its height while a phone's address bar hides, so the section does too;
    // the minimum gives the 3D ring room to open on tablets
    const stage = el.parentElement!.offsetHeight;
    const height = `${Math.round(stage + Math.max(over, stage * 1.1))}px`;
    if (section.style.height !== height) section.style.height = height;
    el.style.transform = `translate3d(${-pinned(section, stage) * over}px,0,0)`;
  });
  return (
    <div ref={ref} className={cn('w-max', className)}>
      {children}
    </div>
  );
}
