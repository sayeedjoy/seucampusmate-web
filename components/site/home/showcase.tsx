import {
  Calendar03Icon,
  ChartUpIcon,
  Location01Icon,
  Notification03Icon,
  Route01Icon,
  SignalFull02Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Reveal } from '../reveal';
import { PhoneTurn } from '../scroll';
import { h2, lead, PhoneFrame, PillLink, TextLink, wrap, type PhoneName } from '../ui';
import { siteConfig } from '@/site.config';

function Showcase({
  id,
  side,
  phone,
  title,
  text,
  points,
  children,
}: {
  id: string;
  side: 'left' | 'right';
  phone: PhoneName;
  title: string;
  text: string;
  points: Array<[IconSvgElement, string]>;
  children: ReactNode;
}) {
  return (
    <section id={id} className="flex items-center py-14 desk:min-h-screen desk:py-0">
      <div
        className={cn(
          wrap,
          'flex flex-col gap-8 tab:flex-row tab:items-center tab:justify-between desk:gap-10',
          side === 'right' && 'tab:flex-row-reverse',
        )}
      >
        <div className="flex flex-col gap-[30px] tab:w-[400px] desk:w-[470px]">
          <Reveal className="flex flex-col gap-[22px]">
            <h2 className={h2}>{title}</h2>
            <p className={cn(lead, 'max-w-[430px]')}>{text}</p>
          </Reveal>
          <Reveal delay={0.05}>
            <ul className="flex flex-col gap-3.5">
              {points.map(([Icon, label]) => (
                <li
                  key={label}
                  className="flex items-center gap-3.5 text-[17px] font-medium tracking-[-0.015em] text-ink"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-tint text-pine">
                    <HugeiconsIcon icon={Icon} className="size-[18px]" aria-hidden />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-wrap items-center gap-[18px]">
            {children}
          </Reveal>
        </div>
        <Reveal className="-order-1 hidden justify-center tab:order-none tab:w-1/2 flat:flex">
          <PhoneTurn from={side === 'left' ? 1 : -1}>
            <PhoneFrame name={phone} />
          </PhoneTurn>
        </Reveal>
      </div>
    </section>
  );
}

export function Showcases() {
  return (
    <>
      <Showcase
        id="glance"
        side="left"
        phone="academics"
        title="Your semester, at a glance."
        text="Classes, results and deadlines on one screen. Open the app in the morning and you know the whole day."
        points={[
          [Calendar03Icon, 'Class routine with a home screen widget'],
          [ChartUpIcon, 'CGPA, marks and attendance tracked'],
          [Notification03Icon, 'Reminders before class and exams'],
        ]}
      >
        <PillLink href={siteConfig.playStoreUrl}>Get the app</PillLink>
        <TextLink href="#features">Explore features</TextLink>
      </Showcase>
      <Showcase
        id="cards"
        side="right"
        phone="bus"
        title="Know where the bus is."
        text="Check every SEU route and stop, then follow a bus live when someone on board is sharing it."
        points={[
          [Route01Icon, 'Every route, stop and departure'],
          [SignalFull02Icon, 'Live location from riders on board'],
          [Location01Icon, 'Find the stop closest to you'],
        ]}
      >
        <PillLink href="/bus" tone="dark">
          Open the bus map
        </PillLink>
        <TextLink href="/tools/academic-calendar">See the calendar</TextLink>
      </Showcase>
    </>
  );
}
