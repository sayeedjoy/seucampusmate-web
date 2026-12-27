'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Reveal({
  children,
  className,
  delay = 0,
  y = 40,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shown]);

  return (
    <div
      ref={ref}
      className={cn(
        'motion-reduce:opacity-100! motion-reduce:transform-none! motion-reduce:transition-none',
        className,
      )}
      style={
        {
          opacity: shown ? 1 : 0,
          transform: shown ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
          transition: `opacity 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) ${delay}s, transform 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) ${delay}s`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/** Above-the-fold CSS entrance so LCP elements paint immediately without waiting for JS hydration. */
export function HeroReveal({
  children,
  className,
  delay = 0,
  y = 40,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  return (
    <div
      className={cn('hero-rise', className)}
      style={
        {
          '--hero-y': `${y}px`,
          '--hero-delay': `${delay}s`,
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/** Headline that rises in word by word on load via CSS. Screen readers get the plain sentence. */
export function WordReveal({ text, className }: { text: string; className?: string }) {
  return (
    <h1 className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {text.split(' ').map((word, i) => (
          <span key={i}>
            <span
              className="hero-rise inline-block"
              style={
                {
                  '--hero-y': '40px',
                  '--hero-dur': '1.2s',
                  '--hero-delay': `${0.1 + i * 0.05}s`,
                } as CSSProperties
              }
            >
              {word}
            </span>{' '}
          </span>
        ))}
      </span>
    </h1>
  );
}
