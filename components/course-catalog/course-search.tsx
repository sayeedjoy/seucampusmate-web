'use client';

import { useEffect, useRef } from 'react';
import { SearchField } from '@/components/tools/search-field';
import { cn } from '@/lib/utils';

/** The kit's search field, plus "/" to focus it and Escape to leave it. */
export function CourseSearch({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key !== '/' || ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
      e.preventDefault();
      root.current?.querySelector('input')?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div
      ref={root}
      className={cn('relative', className)}
      onKeyDown={(e) => e.key === 'Escape' && (e.target as HTMLElement).blur()}
    >
      <SearchField
        value={value}
        onChange={onChange}
        label="Search courses"
        placeholder={placeholder}
      />
      {!value && (
        <kbd
          aria-hidden="true"
          className="pointer-events-none absolute right-3 top-2.5 hidden size-6 place-items-center rounded-md bg-muted font-sans text-sm text-muted-foreground lg:grid dark:bg-card"
        >
          /
        </kbd>
      )}
    </div>
  );
}
