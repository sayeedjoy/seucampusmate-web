import { busRoutes } from '@/app/bus/data';
import { siteConfig } from '@/site.config';
import { DotField } from '../dot-field';
import { Reveal } from '../reveal';
import { PillLink, SectionHead, wrap } from '../ui';
import { CampusGrid, type Line } from './campus/campus';

/** [route id, name shown, two stops on the way] */
const LINES: Array<[number, string, [string, string]]> = [
  [6, 'Uttara', ['Mirpur-10', 'Agargaon']],
  [4, 'Mirpur-1', ['ECB Chattar', 'Mohakhali']],
  [5, 'Gabtoli', ['Shyamoli', 'Farmgate']],
  [8, 'Nilkhet', ['Gulistan', 'Malibagh']],
  [2, 'Jatrabari', ['Basabo', 'Rampura']],
];

/** Stops left to ride, counted from the real route so the tile cannot drift from the bus map. */
const lines: Line[] = LINES.map(([id, from, via]) => {
  const { stops } = busRoutes.find((r) => r.id === id)!;
  const start = stops.findIndex((s) => s.name.includes(from));
  if (start < 0 || via.some((v) => !stops.some((s) => s.name.includes(v))))
    throw new Error(`Bus data no longer has the stops shown for ${from}`);
  return { from, stops: [from, ...via, 'Southeast University'], count: stops.length - start };
});

export function Features() {
  return (
    <section id="features" className="relative scroll-mt-10 py-14 desk:pb-0 desk:pt-28">
      <DotField />
      <div className={`${wrap} relative flex flex-col items-center gap-10 desk:gap-14`}>
        <Reveal className="w-full">
          <SectionHead
            title="Built around how SEU works."
            text="Your bus stops, your grades, your academic calendar. Made for one university, so the details are right."
          />
        </Reveal>
        <CampusGrid lines={lines} />
        <Reveal>
          <PillLink href={siteConfig.playStoreUrl} tone="dark">
            Get every tool free
          </PillLink>
        </Reveal>
      </div>
    </section>
  );
}
