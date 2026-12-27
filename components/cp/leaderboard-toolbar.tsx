import { RefreshCw, Search, X } from 'lucide-react';
import { useRef } from 'react';
import { cn } from '@/lib/utils';

const press =
  'transition-[scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100';
const focus = 'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring';

interface LeaderboardToolbarProps {
  activeOnly: boolean;
  onActiveOnlyChange: (activeOnly: boolean) => void;
  activeCount: number;
  totalCount: number;
  query: string;
  onQueryChange: (query: string) => void;
  onRefresh: () => void;
  refreshing: boolean;
}

export function LeaderboardToolbar({
  activeOnly,
  onActiveOnlyChange,
  activeCount,
  totalCount,
  query,
  onQueryChange,
  onRefresh,
  refreshing,
}: LeaderboardToolbarProps) {
  const input = useRef<HTMLInputElement>(null);
  const options = [
    { label: 'Active', count: activeCount, value: true },
    { label: 'Everyone', count: totalCount, value: false },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div
        role="group"
        aria-label="Who to show"
        className="relative grid h-11 w-full grid-cols-2 rounded-full bg-muted sm:w-64 dark:bg-card"
      >
        {options.map((option) => (
          <button
            key={option.label}
            type="button"
            aria-pressed={activeOnly === option.value}
            onClick={() => onActiveOnlyChange(option.value)}
            className={cn(
              'cursor-pointer rounded-full text-[15px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground',
              focus,
            )}
          >
            {option.label} <span className="font-normal tabular-nums">{option.count}</span>
          </button>
        ))}
        {/* The same labels in selected colours, clipped to the chosen half, so text and pill change together. */}
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-0 grid grid-cols-2 items-center bg-primary text-center text-[15px] font-medium text-primary-foreground transition-[clip-path] duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none',
            activeOnly
              ? '[clip-path:inset(4px_calc(50%+2px)_4px_4px_round_999px)]'
              : '[clip-path:inset(4px_4px_4px_calc(50%+2px)_round_999px)]',
          )}
        >
          {options.map((option) => (
            <span key={option.label}>
              {option.label} <span className="font-normal tabular-nums">{option.count}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="relative min-w-0 flex-1 sm:ml-auto sm:max-w-72">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={input}
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onQueryChange('')}
          placeholder="Find a handle"
          aria-label="Find a handle"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className={cn(
            'h-11 w-full rounded-full border border-input bg-transparent pl-10.5 pr-11 text-base placeholder:text-muted-foreground sm:text-[15px]',
            focus,
          )}
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              onQueryChange('');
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

      <button
        type="button"
        onClick={onRefresh}
        disabled={refreshing}
        aria-label="Refresh from Codeforces"
        className={cn(
          'flex h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full bg-muted text-[15px] font-medium hover:bg-accent disabled:cursor-default disabled:text-muted-foreground sm:px-5 dark:bg-card',
          press,
          focus,
        )}
      >
        <RefreshCw
          aria-hidden="true"
          className={cn('size-4', refreshing && 'animate-spin [animation-duration:700ms]')}
        />
        <span className="hidden sm:inline">Refresh</span>
      </button>
    </div>
  );
}
