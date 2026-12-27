import {
  Award01Icon,
  BloodIcon,
  Bus01Icon,
  CalculatorIcon,
  File02Icon,
  Notification03Icon,
  Wallet01Icon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { Reveal } from '../reveal';

const TOOLS = [
  { icon: File02Icon, name: 'Exam routine', detail: 'By course code' },
  { icon: CalculatorIcon, name: 'CGPA calculator', detail: 'With a target' },
  { icon: Bus01Icon, name: 'Bus schedule', detail: 'Routes and stops' },
  { icon: Notification03Icon, name: 'Notices', detail: 'Every new one' },
  { icon: Wallet01Icon, name: 'Tuition fees', detail: 'With your waiver' },
  { icon: BloodIcon, name: 'Blood donors', detail: 'Within SEU' },
  { icon: Award01Icon, name: 'CP leaderboard', detail: 'Codeforces ranks' },
];

/** What costs nothing: the word, and the whole list beside it. */
export function FreeCard() {
  return (
    <Reveal className="grid h-full gap-6 rounded-[28px] border border-[#e0e6e3] bg-white p-[22px] tab:grid-cols-[210px_1fr] tab:gap-8 tab:p-7">
      <div className="flex flex-col justify-end">
        <p className="-ml-1 text-[88px] leading-[0.9] font-medium tracking-[-0.055em] text-ink tab:text-[100px]">
          Free
        </p>
        <p className="mt-3 text-[18px] leading-[1.4] text-pretty text-body">
          for every core tool, for as long as you study here
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-[#e8edeb] tab:-my-1.5">
        {TOOLS.map((t) => (
          <li key={t.name} className="flex min-h-9 flex-1 items-center gap-2.5 text-[15px]">
            <HugeiconsIcon icon={t.icon} className="size-[18px] shrink-0 text-pine" aria-hidden />
            <span className="font-medium text-ink">{t.name}</span>
            <span className="ml-auto text-[13px] text-body">{t.detail}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  );
}
