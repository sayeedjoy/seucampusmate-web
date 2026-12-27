'use client';

import { RefreshCw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { control, rise, ToolButton, ToolPage } from '@/components/tools/kit';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { EventList, NextEvent } from './event-list';
import { type CalendarEvent, daysUntil, toCalendarEvent } from './events';
import { MonthPanel } from './month-panel';
import { useAcademicCalendar } from './use-academic-calendar';

const columns = 'grid items-start gap-12 desk:grid-cols-[minmax(0,1fr)_380px]';

function findNext(events: CalendarEvent[]) {
  return events
    .filter(
      (e): e is CalendarEvent & { start: Date } => e.start !== null && daysUntil(e.start) >= 0,
    )
    .reduce<(CalendarEvent & { start: Date }) | undefined>(
      (first, e) => (first && first.start <= e.start ? first : e),
      undefined,
    );
}

export default function AcademicCalendarPage() {
  const { events: rows, loading, refreshing, isSample, refresh } = useAcademicCalendar();
  const [semester, setSemester] = useState('All');
  const events = useMemo(() => rows.map(toCalendarEvent), [rows]);
  const semesters = [...new Set(events.map((e) => e.semester))];
  // A refresh can drop the chosen semester.
  const chosen = semesters.includes(semester) ? semester : 'All';
  const next = isSample ? undefined : findNext(events);

  return (
    <ToolPage
      title="Academic calendar"
      text="Class, exam, payment and holiday dates for each semester at Southeast University."
    >
      {loading ? (
        <LoadingSkeleton />
      ) : (
        <div className={rise}>
          {isSample && (
            <section className="mb-10 flex flex-col items-start gap-x-8 gap-y-4 rounded-3xl bg-muted p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:bg-card">
              <div role="alert">
                <h2 className="text-xl font-medium tracking-[-0.03em] text-pretty">
                  These are old sample dates, not the current calendar
                </h2>
                <p className="mt-1 text-pretty text-muted-foreground">
                  The real calendar didn’t load, so you’re seeing an example from 2025. Don’t plan
                  around it.
                </p>
              </div>
              <RefreshButton tone="primary" label="Try again" busy={refreshing} onClick={refresh} />
            </section>
          )}
          <div className={columns}>
            <div className="min-w-0">
              {next && (
                <div className="mb-10">
                  <NextEvent event={next} />
                </div>
              )}
              <EventList
                events={chosen === 'All' ? events : events.filter((e) => e.semester === chosen)}
                controls={
                  <>
                    <Select value={chosen} onValueChange={setSemester}>
                      <SelectTrigger
                        aria-label="Semester"
                        className={cn(
                          control,
                          'w-auto min-w-44 flex-1 cursor-pointer rounded-full px-4 sm:w-52 sm:flex-none',
                        )}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent position="popper" align="start" className="rounded-2xl p-1">
                        {['All', ...semesters].map((name) => (
                          <SelectItem
                            key={name}
                            value={name}
                            className="h-11 cursor-pointer rounded-xl pl-3 text-[15px]"
                          >
                            {name === 'All' ? 'All semesters' : name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {!isSample && (
                      <RefreshButton label="Refresh" busy={refreshing} onClick={refresh} />
                    )}
                  </>
                }
              />
            </div>
            <MonthPanel events={events} />
          </div>
        </div>
      )}
    </ToolPage>
  );
}

function RefreshButton({
  tone = 'soft',
  label,
  busy,
  onClick,
}: {
  tone?: 'soft' | 'primary';
  label: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <ToolButton
      tone={tone}
      onClick={onClick}
      disabled={busy}
      aria-busy={busy}
      title="Ctrl+R"
      className="shrink-0"
    >
      <RefreshCw className={cn('size-4', busy && 'animate-spin')} aria-hidden="true" />
      {label}
    </ToolButton>
  );
}

function LoadingSkeleton() {
  const block = 'rounded-full bg-muted dark:bg-card';
  return (
    <div role="status" className={cn(columns, 'animate-pulse')}>
      <span className="sr-only">Loading the calendar</span>
      <div>
        <div className="mb-10 h-[232px] rounded-3xl bg-muted sm:h-[196px] dark:bg-card" />
        <div className={cn(block, 'mb-8 h-11 w-56')} />
        <div className={cn(block, 'mb-3 h-7 w-40')} />
        <div className="border-t border-border">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex h-20 gap-6 border-b border-border py-4">
              <div className={cn(block, 'h-5 w-24')} />
              <div className={cn(block, 'h-5 w-52')} />
            </div>
          ))}
        </div>
      </div>
      <div className="h-[570px] rounded-3xl bg-muted dark:bg-card" />
    </div>
  );
}
