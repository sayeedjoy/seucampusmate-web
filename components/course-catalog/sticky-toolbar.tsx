'use client';

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** Same thresholds as the site header (components/navbar/header.tsx), so the two move as one. */
function useNavHidden() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 4) return;
      setHidden(y > last && y > 120);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return hidden;
}

/**
 * Sticks to the top of the page, below the floating nav while that is showing.
 * Must be at least 80px tall: the cover hides behind it until it sticks.
 */
export function StickyToolbar({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const navHidden = useNavHidden();
  return (
    <>
      {/* Keeps rows from showing around the nav above the stuck toolbar. */}
      <div aria-hidden="true" className="pointer-events-none sticky top-0 z-20 h-0">
        <div className="h-20 bg-background" />
      </div>
      <div
        className={cn(
          'sticky z-30 bg-background pt-3 transition-[top] duration-[550ms] ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none',
          navHidden ? 'top-0' : 'top-20 desk:top-[74px]',
          className,
        )}
      >
        {children}
      </div>
    </>
  );
}

/**
 * After a filter change, brings the results back under the toolbar if they had scrolled past it.
 * Give the element a scroll margin that clears the nav and the toolbar.
 */
export function useResultsInView<T extends HTMLElement>(filter: string) {
  const ref = useRef<T>(null);
  const last = useRef(filter);
  useLayoutEffect(() => {
    if (last.current === filter) return;
    last.current = filter;
    const el = ref.current;
    if (el && el.getBoundingClientRect().top < 80) el.scrollIntoView({ behavior: 'instant' });
  }, [filter]);
  return ref;
}
