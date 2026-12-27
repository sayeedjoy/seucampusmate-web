import type { ReactNode } from 'react';
import { Message, panelTitle, rise, ToolPage } from '@/components/tools/kit';
import type { Hackathon } from '@/lib/db/schema';
import { EventList } from './event-list';
import { NextEvent } from './next-event';

/** `today` is 'YYYY-MM-DD'. `upcoming` comes soonest first, `past` most recent first. */
export function HackathonBoard({
  upcoming,
  past,
  today,
}: {
  upcoming: Hackathon[];
  past: Hackathon[];
  today: string;
}) {
  const next = upcoming.find((event) => !event.isPostponed) ?? upcoming[0];
  const later = upcoming.filter((event) => event !== next);
  return (
    <ToolPage
      title="Hackathon Tracker Bangladesh"
      text="Hackathons across Bangladesh, with the date, the place and a link to register for each one."
    >
      <div className={rise}>
        {next ? (
          <NextEvent event={next} today={today} />
        ) : (
          <Message
            title="No upcoming hackathons right now"
            text={
              past.length > 0
                ? 'New events show up here once their date is set. The hosts below have run them before.'
                : 'New events show up here once their date is set.'
            }
          />
        )}
        {later.length > 0 && (
          <Section title="Also coming up" count={later.length}>
            <EventList events={later} />
          </Section>
        )}
        {past.length > 0 && (
          <Section title="Past" count={past.length}>
            <EventList events={past} quiet />
          </Section>
        )}
      </div>
    </ToolPage>
  );
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <section className="mt-14">
      <h2 className={`${panelTitle} mb-4`}>
        {title} <span className="font-normal tabular-nums text-muted-foreground">{count}</span>
      </h2>
      {children}
    </section>
  );
}
