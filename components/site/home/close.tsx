import { Liquid } from '../liquid';
import { Reveal } from '../reveal';
import { card, h2, lead, PhoneFrame, PillLink, PlayButton, wrap } from '../ui';
import { WebTools } from '../widgets/web-tools';

export function OnTheWeb() {
  return (
    <section className="py-14 desk:py-28">
      <div className={wrap}>
        <Reveal>
          <div
            className={`${card} flex flex-col gap-10 rounded-[32px]! p-6 tab:p-10 desk:flex-row desk:items-center desk:justify-between desk:p-12`}
          >
            <div className="flex max-w-[470px] flex-col items-start gap-6">
              <h2 className={h2}>Need it on a laptop? Use the web tools.</h2>
              <p className={lead}>
                The calculators and search tools run in your browser too. No install, and most work
                without an account.
              </p>
              <PillLink href="/tools/cgpa-calculator" tone="dark">
                Calculate your CGPA
              </PillLink>
            </div>
            <div className="w-full desk:w-[474px]">
              <WebTools />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const FACTS = ['No subscription', 'Core tools free', 'Rated 4.9'];

/** The phone lands in the lower half, cropped by the section; the footer's rounded top overlaps the last 40px. */
export function Cta() {
  return (
    <section id="cta" className="relative -mb-10 overflow-clip bg-[#061512] desk:h-[990px]">
      <Liquid look="night" />
      <div className="relative flex flex-col items-center gap-[22px] px-4 pt-24 text-center desk:pt-[180px]">
        <Reveal className="flex flex-col items-center gap-[22px]">
          <h2 className="max-w-[640px] text-[40px] font-medium leading-[1.04] tracking-[-0.042em] text-balance text-white tab:text-[52px] desk:text-[72px]">
            Make the next semester easier.
          </h2>
          <p className="max-w-[453px] text-[17px] leading-[1.55] text-pretty text-white/75">
            Free on Google Play. Add your routine once and the rest falls into place.
          </p>
          <PlayButton className="border-transparent" />
        </Reveal>
        <Reveal delay={0.1}>
          <ul className="flex divide-x divide-white/20 whitespace-nowrap text-[13px] leading-none tab:text-[14px] text-white/75">
            {FACTS.map((fact) => (
              <li key={fact} className="px-2.5 tab:px-4">
                {fact}
              </li>
            ))}
          </ul>
        </Reveal>
        <div className="relative mt-6 hidden h-[400px] w-full justify-center flat:flex">
          <PhoneFrame name="home" className="self-start pocket:opacity-0" />
          <div
            data-pocket="cta"
            className="pointer-events-none absolute inset-x-0 -top-16 bottom-0"
          />
        </div>
      </div>
    </section>
  );
}
