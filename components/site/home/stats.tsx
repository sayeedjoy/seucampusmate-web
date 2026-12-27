import { DotField } from '../dot-field';
import { Reveal } from '../reveal';
import { SectionHead, wrap } from '../ui';
import { StatDownloads, StatRating, StatTools } from '../widgets/stats';
import { FreeCard } from './free';

export function Stats() {
  return (
    <section className="relative py-14 desk:pb-0 desk:pt-28">
      <DotField className="h-[520px]" />
      <div className={`${wrap} relative flex flex-col gap-10 desk:gap-14`}>
        <Reveal>
          <SectionHead
            title="Numbers students can check."
            text="Counted on Google Play, where you can read every review yourself."
          />
        </Reveal>
        <div className="grid gap-4 tab:grid-cols-2 desk:h-[633px] desk:grid-rows-[1fr_300px]">
          <div className="h-[420px] tab:max-desk:col-span-2 desk:row-span-2 desk:h-auto">
            <StatDownloads />
          </div>
          <div className="grid gap-4 tab:max-desk:col-span-2 tab:grid-cols-2">
            <div className="h-[290px] desk:h-auto">
              <StatRating />
            </div>
            <div className="h-[290px] desk:h-auto">
              <StatTools />
            </div>
          </div>
          <div className="tab:max-desk:col-span-2">
            <FreeCard />
          </div>
        </div>
      </div>
    </section>
  );
}
