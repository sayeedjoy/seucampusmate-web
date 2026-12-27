import { ArrowUpRight, CalendarDays, Globe, MapPin } from 'lucide-react';
import { heroPanel, ToolButton } from '@/components/tools/kit';
import type { Hackathon } from '@/lib/db/schema';
import { cn } from '@/lib/utils';
import { daysUntil, formatEventDates } from './dates';
import { EventBanner } from './event-banner';

export function NextEvent({ event, today }: { event: Hackathon; today: string }) {
  const Place = event.isOnline ? Globe : MapPin;
  return (
    <article
      className={cn(
        heroPanel,
        'grid gap-6 tab:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] tab:gap-8',
      )}
    >
      <EventBanner
        src={event.bannerUrl}
        alt=""
        className="tab:order-last tab:self-start desk:h-full desk:min-h-80"
      />
      <div className="flex min-w-0 flex-col">
        <Countdown event={event} today={today} />
        <h2 className="mt-8 text-[28px] font-medium leading-tight tracking-[-0.03em] text-balance [overflow-wrap:anywhere] tab:mt-auto tab:pt-10">
          {event.name}
        </h2>
        <p className="mt-1 text-white/80 [overflow-wrap:anywhere]">Hosted by {event.host}</p>
        <ul className="mt-5 grid gap-2">
          <li className="flex gap-2.5">
            <CalendarDays aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mint-soft" />
            {formatEventDates(event.eventDate, event.endDate)}
          </li>
          <li className="flex gap-2.5">
            <Place aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-mint-soft" />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {event.isOnline ? 'Online' : event.location}
            </span>
          </li>
        </ul>
        <ToolButton asChild className="mt-6 self-start">
          <a href={event.eventLink} target="_blank" rel="noopener noreferrer">
            Visit event
            <ArrowUpRight aria-hidden="true" />
          </a>
        </ToolButton>
      </div>
    </article>
  );
}

function Countdown({ event, today }: { event: Hackathon; today: string }) {
  const figure = 'text-[56px] font-medium leading-[0.9] tracking-[-0.05em] sm:text-[72px]';
  if (event.isPostponed) {
    return (
      <div>
        <p className={figure}>Postponed</p>
        <p className="mt-3 text-white/80">Check the event page for the latest date.</p>
      </div>
    );
  }
  const days = daysUntil(event.eventDate, today);
  if (days === null) return null;
  if (days < 2) return <p className={figure}>{days === 1 ? 'Tomorrow' : 'Today'}</p>;
  return (
    <p className="flex items-end gap-3">
      <span className="text-[88px] font-medium leading-[0.8] tracking-[-0.05em] tabular-nums sm:text-[112px]">
        {days}
      </span>
      <span className="text-lg leading-tight text-white/80">
        days
        <br />
        to go
      </span>
    </p>
  );
}
