'use client';

import { type ReactNode, useMemo, useState } from 'react';
import { heroPanel, panelTitle, ToolButton } from '@/components/tools/kit';
import { cn } from '@/lib/utils';
import { type CalendarEvent, daysUntil, groupByMonth, isPast } from './events';

function when({ start, end }: CalendarEvent) {
  if (!start) return '';
  const days = daysUntil(start);
  if (days > 1) return `In ${days} days`;
  if (days === 1) return 'Tomorrow';
  if (end && daysUntil(end) >= 0) return days === 0 ? 'Today' : 'Now';
  return '';
}

export function NextEvent({ event }: { event: CalendarEvent & { start: Date } }) {
  const days = daysUntil(event.start);
  return (
    <section
      aria-label="Next date"
      className={cn(
        heroPanel,
        'flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between sm:gap-10',
      )}
    >
      <div className="min-w-0">
        <p className="text-[15px] text-white/80">Next date</p>
        <h2 className="mt-3 text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-pretty [overflow-wrap:anywhere] sm:mt-8">
          {event.details}
        </h2>
        <p className="mt-1.5 text-[15px] text-white/80">
          {event.date}, {event.semester}
        </p>
      </div>
      <p className="flex shrink-0 items-baseline gap-3 sm:flex-col sm:items-end sm:gap-2.5">
        {days > 1 ? (
          <>
            <span className="text-[72px] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums sm:text-[88px]">
              {days}
            </span>
            <span className="text-[17px] text-white/80">days left</span>
          </>
        ) : (
          <span className="text-5xl font-medium leading-none tracking-[-0.05em]">
            {days === 1 ? 'Tomorrow' : 'Today'}
          </span>
        )}
      </p>
    </section>
  );
}

/** `controls` sit in one row with the button that shows past dates. */
export function EventList({ events, controls }: { events: CalendarEvent[]; controls: ReactNode }) {
  const [showPast, setShowPast] = useState(false);
  const months = useMemo(() => groupByMonth(events), [events]);
  const past = months.filter((month) => month.past);
  // With nothing ahead there is no reason to hide what has passed.
  const canHide = past.length > 0 && events.some((event) => event.end && !isPast(event));
  const shown = canHide && !showPast ? months.filter((month) => !month.past) : months;
  const count = past.reduce((sum, month) => sum + month.events.length, 0);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2.5">
        {controls}
        {canHide && (
          <ToolButton
            tone="soft"
            aria-expanded={showPast}
            onClick={() => setShowPast(!showPast)}
            className="sm:ml-auto"
          >
            {showPast ? 'Hide' : 'Show'} {count} past {count === 1 ? 'date' : 'dates'}
          </ToolButton>
        )}
      </div>
      <div className="space-y-10">
        {shown.map(({ label, past: over, events: list }) => (
          <section key={label}>
            <h2 className={cn(panelTitle, 'mb-3', over && 'text-muted-foreground')}>{label}</h2>
            <ul className="border-t border-border">
              {list.map((event, i) => (
                <EventRow key={`${event.date}-${i}`} event={event} />
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function EventRow({ event }: { event: CalendarEvent }) {
  const past = isPast(event);
  const status = past ? '' : when(event);
  return (
    <li
      className={cn(
        'grid gap-x-6 gap-y-1 border-b border-border py-4 text-[15px] sm:grid-cols-[9.5rem_minmax(0,1fr)_auto]',
        past && 'text-muted-foreground',
      )}
    >
      <p className="flex justify-between gap-4 leading-6 tabular-nums">
        <span>{event.date}</span>
        <span className="text-muted-foreground sm:hidden">{status}</span>
      </p>
      <div className="min-w-0">
        <h3
          className={cn(
            'text-[17px] leading-6 tracking-[-0.015em] text-pretty [overflow-wrap:anywhere]',
            !past && 'font-medium',
          )}
        >
          {event.details}
        </h3>
        <p className="mt-0.5 text-muted-foreground">
          {event.semester}
          {event.important && !past && <span className="text-destructive">, important</span>}
        </p>
      </div>
      <p className="hidden leading-6 tabular-nums text-muted-foreground sm:block">{status}</p>
    </li>
  );
}
