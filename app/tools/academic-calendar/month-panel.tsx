'use client';

import { useState } from 'react';
import { panel, ToolButton } from '@/components/tools/kit';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { type CalendarEvent, eventsOn } from './events';

const fullDate = (date: Date) =>
  date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

export function MonthPanel({ events }: { events: CalendarEvent[] }) {
  const [month, setMonth] = useState(() => new Date());
  const [day, setDay] = useState<Date>();
  const onDay = day ? eventsOn(events, day) : [];

  return (
    <section
      aria-label="Month view"
      className={cn(panel, 'mx-auto w-full max-w-[420px] desk:sticky desk:top-28 desk:max-w-none')}
    >
      <Calendar
        mode="single"
        month={month}
        onMonthChange={setMonth}
        selected={day}
        onSelect={setDay}
        modifiers={{ hasEvents: (date) => eventsOn(events, date).length > 0 }}
        modifiersClassNames={{
          hasEvents:
            'font-medium after:pointer-events-none after:absolute after:bottom-1.5 after:left-1/2 after:z-20 after:size-1 after:-translate-x-1/2 after:rounded-full after:bg-primary data-[selected=true]:after:bg-primary-foreground',
          today: 'rounded-full bg-transparent inset-ring inset-ring-primary/50',
        }}
        labels={{
          labelDayButton: (date, modifiers) =>
            [modifiers.today && 'Today', fullDate(date), modifiers.hasEvents && 'has dates']
              .filter(Boolean)
              .join(', '),
        }}
        className="w-full bg-transparent p-0 [--cell-radius:999px] [--cell-size:2.5rem] [&_button]:cursor-pointer [&_button:hover]:bg-accent [&_button[data-selected-single=true]]:bg-primary [&_td_button]:rounded-full [&_td_button]:text-[15px]"
        classNames={{ root: 'w-full', week: 'mt-1 flex w-full' }}
      />
      <div className="mt-4 border-t border-border pt-4">
        <div aria-live="polite">
          {day ? (
            <>
              <h2 className="font-medium">{fullDate(day)}</h2>
              {onDay.length > 0 ? (
                <ul className="mt-2 space-y-3">
                  {onDay.map((event, i) => (
                    <li key={i} className="text-[15px]">
                      <p className="text-pretty [overflow-wrap:anywhere]">{event.details}</p>
                      <p className="text-sm text-muted-foreground">
                        {event.date}, {event.semester}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1 text-[15px] text-muted-foreground">Nothing on this day.</p>
              )}
            </>
          ) : (
            <p className="text-[15px] text-muted-foreground">
              A dot marks a day with something on. Pick one to see it here.
            </p>
          )}
        </div>
        <ToolButton tone="raised" onClick={() => setMonth(new Date())} className="mt-4 w-full">
          Go to today
        </ToolButton>
      </div>
    </section>
  );
}
