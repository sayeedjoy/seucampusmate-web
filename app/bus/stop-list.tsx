import { focus } from '@/components/tools/kit';
import { cn } from '@/lib/utils';
import type { BusStop } from './types';

export function StopList({
  stops,
  selected,
  onSelect,
}: {
  stops: BusStop[];
  selected: BusStop | null;
  onSelect: (stop: BusStop) => void;
}) {
  return (
    <ol className="mt-3 min-h-0 desk:overflow-y-auto">
      {stops.map((stop, i) => {
        const active = stop.id === selected?.id;
        return (
          <li key={stop.id}>
            <button
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(stop)}
              className={cn(
                'relative flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-1.5 text-left text-[15px] leading-snug transition-colors duration-100',
                active ? 'bg-background font-medium' : 'hover:bg-background/60',
                focus,
                '-outline-offset-2',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'absolute left-[25px] w-0.5 bg-primary/35',
                  i === 0 ? 'top-1/2' : 'top-0',
                  i === stops.length - 1 ? 'bottom-1/2' : 'bottom-0',
                )}
              />
              <span
                className={cn(
                  'relative grid size-7 shrink-0 place-items-center rounded-full border-2 border-primary text-[13px] font-medium tabular-nums',
                  active ? 'bg-primary text-primary-foreground' : 'bg-background text-primary',
                )}
              >
                {stop.id}
              </span>
              {stop.name}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
