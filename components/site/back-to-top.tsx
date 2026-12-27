'use client';

import { ArrowUp02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

export function BackToTop() {
  const toTop = () => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
  };
  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      className="grid size-11 cursor-pointer place-items-center rounded-full bg-mint text-ink outline-offset-3 transition-colors hover:bg-mint-soft focus-visible:outline-2 focus-visible:outline-white"
    >
      <HugeiconsIcon icon={ArrowUp02Icon} className="size-[18px]" />
    </button>
  );
}
