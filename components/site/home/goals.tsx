import { Reveal } from '../reveal';
import { StackShrink } from '../scroll';
import { h2, lead, PhoneFrame, PillLink, wrap } from '../ui';
import { CoversCard, DatesCard, DayCard } from './goals/cards';
import { siteConfig } from '@/site.config';

/** Under `desk` the cards stack only where the screen is tall enough to show a whole one. */
const cell =
  'h-[500px] [@media(width<75rem)_and_(min-height:37rem)]:sticky desk:sticky desk:h-[56vh] desk:min-h-[440px]';

export function Goals() {
  return (
    <section className="py-14 desk:pb-0 desk:pt-28">
      <div className={`${wrap} flex flex-col gap-9 desk:flex-row desk:justify-end`}>
        <Reveal className="hidden justify-center desk:w-[520px] desk:flex-none flat:flex">
          <PhoneFrame name="calendar" className="desk:sticky desk:top-32" />
        </Reveal>
        <div className="flex flex-col gap-10 desk:w-[552px] desk:gap-[72px]">
          <Reveal className="flex flex-col items-start gap-[30px]">
            <div className="flex flex-col gap-5">
              <h2 className={h2}>Deadlines that remember themselves.</h2>
              <p className={`${lead} max-w-[460px]`}>
                Set your routine once and CampusMate reminds you about class, exams and submissions.
              </p>
            </div>
            <PillLink href={siteConfig.playStoreUrl}>Set up your routine</PillLink>
          </Reveal>
          <div id="goals-stack" className="flex flex-col gap-4 desk:gap-0">
            <div id="goal-card-1" className={`${cell} top-[76px] desk:top-[126px] desk:z-1`}>
              <StackShrink nextId="goal-card-2">
                <DatesCard />
              </StackShrink>
            </div>
            <div className="hidden h-[calc(10vh+44px)] desk:block" />
            <div id="goal-card-2" className={`${cell} top-[84px] desk:top-[148px] desk:z-2`}>
              <StackShrink nextId="goal-card-3">
                <DayCard />
              </StackShrink>
            </div>
            <div className="hidden h-[calc(10vh+22px)] desk:block" />
            <div id="goal-card-3" className={`${cell} top-[92px] desk:top-[170px] desk:z-3`}>
              <CoversCard />
            </div>
            <div className="hidden h-[26vh] desk:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
