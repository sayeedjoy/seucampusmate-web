import { ArrowUpRight, CalendarClock, Globe, MapPin } from 'lucide-react';
import type { Hackathon } from '@/lib/db/schema';
import { cn } from '@/lib/utils';
import { formatEventDates } from './dates';
import { EventBanner } from './event-banner';

/** Hairline list of events. `quiet` is for past ones: no banner, softer names. */
export function EventList({ events, quiet }: { events: Hackathon[]; quiet?: boolean }) {
  return (
    <ul className="border-t border-border">
      {events.map((event) => (
        <li key={event.id} className="border-b border-border">
          <EventRow event={event} quiet={quiet} />
        </li>
      ))}
    </ul>
  );
}

function EventRow({ event, quiet }: { event: Hackathon; quiet?: boolean }) {
  const Place = event.isOnline ? Globe : MapPin;
  return (
    <a
      href={event.eventLink}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-3 -outline-offset-2 transition-colors duration-100 hover:bg-muted/70 focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-ring active:bg-muted sm:px-4',
        quiet
          ? 'py-3 sm:grid-cols-[11.5rem_minmax(0,1fr)_auto]'
          : 'py-4 sm:grid-cols-[9rem_minmax(0,1fr)_auto] sm:gap-x-6',
      )}
    >
      {!quiet && (
        <div className="hidden sm:block">
          <EventBanner src={event.bannerUrl} alt="" className="rounded-xl" />
        </div>
      )}
      {quiet && <EventDate event={event} className="hidden text-muted-foreground sm:flex" />}
      <span className="min-w-0">
        {!quiet && <EventDate event={event} className="font-medium text-primary" />}
        <span
          className={cn(
            'block font-medium [overflow-wrap:anywhere]',
            quiet ? 'text-[15px] text-foreground/85' : 'text-lg leading-snug tracking-[-0.02em]',
          )}
        >
          {event.name}
        </span>
        {quiet && <EventDate event={event} className="text-muted-foreground sm:hidden" />}
        <span className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-muted-foreground">
          <span className="[overflow-wrap:anywhere]">{event.host}</span>
          <span className="flex min-w-0 gap-1.5">
            <Place aria-hidden="true" className="mt-[3px] size-3.5 shrink-0" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {event.isOnline ? 'Online' : event.location}
            </span>
          </span>
        </span>
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-5 text-muted-foreground transition-colors duration-150 group-hover:text-foreground"
      />
    </a>
  );
}

function EventDate({ event, className }: { event: Hackathon; className?: string }) {
  return (
    <span className={cn('flex flex-wrap items-center gap-x-2 text-sm tabular-nums', className)}>
      {event.isPostponed && (
        <span className="inline-flex items-center gap-1.5 font-medium text-chart-5">
          <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
          Postponed
        </span>
      )}
      <span>{formatEventDates(event.eventDate, event.endDate)}</span>
    </span>
  );
}
