import { PhoneLane, RingTitle } from '../scroll';
import { h2, lead, PhoneFrame, type PhoneName } from '../ui';

const PHONES: PhoneName[] = ['home', 'bus', 'academics', 'calendar', 'cover', 'notices'];

export function Ring() {
  return (
    <section id="ring" className="relative desk:h-[230vh]">
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center gap-10 overflow-clip">
        <div data-pocket="ring" className="absolute inset-0 desk:hidden" />
        <RingTitle className="relative flex max-w-[520px] flex-col items-center gap-4 px-4 text-center">
          <h2 className={h2}>Class, commute, community. All in one app.</h2>
          <p className={`${lead} max-w-[340px]`}>Six of the screens you&apos;ll open most.</p>
        </RingTitle>
        <PhoneLane className="hidden gap-4 self-start px-4 tab:px-7 flat:flex pocket:invisible pocket:absolute">
          {PHONES.map((name) => (
            <PhoneFrame key={name} name={name} className="w-[200px]! shrink-0" />
          ))}
        </PhoneLane>
      </div>
    </section>
  );
}
