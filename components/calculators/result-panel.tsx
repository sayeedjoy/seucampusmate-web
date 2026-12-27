'use client';

import { ArrowDown } from 'lucide-react';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { focus, heroPanel, panelTitle, press } from '@/components/tools/kit';
import { cn } from '@/lib/utils';

const figureSize = (figure: string) => {
  if (/^[\d.]{1,4}$/.test(figure)) return 'text-[96px] tracking-[-0.05em]';
  if (figure.length <= 9) return 'text-[60px] tracking-[-0.045em] sm:text-[68px]';
  if (figure.length <= 11) return 'text-[44px] tracking-[-0.04em] sm:text-[52px]';
  return 'text-[28px] tracking-[-0.03em] sm:text-[32px]';
};

/**
 * The live figure of a calculator, sticky beside the inputs on wide screens. Below that it sits under
 * them, so a bar at the bottom of the screen carries the figure until the panel's own figure scrolls into view.
 */
export function ResultPanel({
  label,
  figure,
  placeholder,
  note,
  children,
}: {
  label: string;
  figure: string | null;
  placeholder: string;
  note: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLElement>(null);
  const figureRef = useRef<HTMLParagraphElement>(null);
  const [below, setBelow] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setBelow(!entry.isIntersecting && entry.boundingClientRect.top > 0),
    );
    if (figureRef.current) observer.observe(figureRef.current);
    return () => observer.disconnect();
  }, []);

  const showBar = below && figure !== null;

  return (
    <>
      <section
        ref={panelRef}
        aria-labelledby={titleId}
        className={cn(heroPanel, 'scroll-mt-24 desk:sticky desk:top-24')}
      >
        <h2 id={titleId} className={panelTitle}>
          {label}
        </h2>
        <div aria-live="polite" aria-atomic="true">
          <p
            ref={figureRef}
            aria-hidden={figure === null}
            className={cn(
              'mt-6 flex h-24 items-end font-medium whitespace-nowrap tabular-nums',
              figureSize(figure ?? placeholder),
              'leading-[0.85]',
              figure === null && 'text-white/25',
            )}
          >
            {figure ?? placeholder}
          </p>
          <div className="mt-4 min-h-12 text-white/80">{note}</div>
        </div>
        {children}
      </section>

      <button
        type="button"
        inert={!showBar}
        onClick={() =>
          panelRef.current?.scrollIntoView({
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          })
        }
        className={cn(
          heroPanel,
          'fixed bottom-5 left-4 right-[88px] z-40 flex h-14 max-w-sm cursor-pointer items-center gap-3 rounded-full px-5 py-0 text-left shadow-lg sm:py-0 desk:hidden',
          press,
          focus,
          'transition-[scale,opacity,translate]',
          !showBar && 'translate-y-2 opacity-0 motion-reduce:translate-y-0',
        )}
      >
        <span className="truncate text-[15px] text-white/80">{label}</span>
        <span className="ml-auto text-xl font-medium tracking-[-0.03em] tabular-nums">
          {figure}
        </span>
        <ArrowDown className="size-4 shrink-0 text-white/80" aria-hidden="true" />
      </button>
    </>
  );
}
