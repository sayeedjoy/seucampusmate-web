'use client';

import { Search, X } from 'lucide-react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';
import { focus, press } from './kit';

export function SearchField({
  value,
  onChange,
  label,
  placeholder = label,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  className?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className={cn('relative min-w-0', className)}>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <input
        ref={input}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && onChange('')}
        placeholder={placeholder}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        className={cn(
          'h-11 w-full rounded-full border border-input bg-transparent pl-10.5 pr-11 text-base placeholder:text-muted-foreground sm:text-[15px]',
          focus,
        )}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange('');
            input.current?.focus();
          }}
          className={cn(
            'absolute right-1 top-1 grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground',
            press,
            focus,
          )}
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
