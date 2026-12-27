import { Marquee } from '@/components/ui/marquee';
import { AppIcon, type AppIconName } from '../fx/glyph';
import { DotField } from '../dot-field';
import { Reveal } from '../reveal';
import { h2, lead, PhoneFrame, wrap } from '../ui';
import { BusTile, CgpaTile, ExamTile, FeeTile } from './bento/tiles';

const STRIP: Array<[AppIconName, string]> = [
  ['class-routine', 'Routine'],
  ['cgpa', 'CGPA'],
  ['bus', 'Bus'],
  ['exams', 'Exams'],
  ['notices', 'Notices'],
  ['tuition', 'Tuition'],
  ['cover-page', 'Cover pages'],
  ['faculty-review', 'Faculty reviews'],
  ['donors', 'Blood donors'],
  ['cp-ranking', 'CP ranking'],
  ['prayer', 'Prayer times'],
  ['forum', 'Forum'],
];

const TITLE = 'Everything for a calmer semester.';
const TEXT = 'The things you check every day, built into one app.';

export function Bento() {
  return (
    <>
      <section id="bento" className="relative pt-14 desk:h-[160vh] desk:pt-0">
        <DotField className="desk:h-screen" />
        <div
          id="bento-stage"
          className="relative flex flex-col gap-9 desk:sticky desk:top-0 desk:h-screen desk:justify-center"
        >
          <Reveal className="mx-auto flex max-w-[520px] flex-col items-center gap-3.5 px-4 text-center desk:hidden">
            <h2 className={h2}>{TITLE}</h2>
            <p className={lead}>{TEXT}</p>
          </Reveal>
          <div className={wrap}>
            <div className="cb">
              <Reveal className="cb-head">
                <h2 className={h2}>{TITLE}</h2>
                <p className={`${lead} mt-3`}>{TEXT}</p>
              </Reveal>
              <article id="bento-home" className="cb-tile cb-home">
                <h3 className="cb-copy">
                  <b>Your day, on one screen.</b> Notices, dates and shortcuts, the moment you open
                  it.
                </h3>
                <div id="bento-slot" className="cb-phone">
                  <PhoneFrame name="home" className="hidden w-full! flat:block" />
                </div>
              </article>
              <BusTile />
              <CgpaTile />
              <ExamTile />
              <FeeTile />
            </div>
          </div>
        </div>
      </section>
      <section aria-label="Tools in CampusMate" className="overflow-clip py-14">
        <p className="mb-5 text-center text-[15px] text-body">
          Fifteen tools and counting, all in the same app
        </p>
        <div className="[mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)] motion-reduce:[&_.animate-marquee]:[animation-play-state:paused]">
          <Marquee repeat={3} className="[--duration:50s] [--gap:3rem]">
            {STRIP.map(([icon, name]) => (
              <span
                key={name}
                className="flex items-center gap-2.5 text-[20px] font-medium tracking-[-0.03em] text-ink/70"
              >
                <AppIcon name={icon} size={34} />
                {name}
              </span>
            ))}
          </Marquee>
        </div>
      </section>
    </>
  );
}
