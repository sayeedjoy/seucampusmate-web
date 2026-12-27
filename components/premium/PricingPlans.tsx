'use client';

import Link from 'next/link';
import { MinusSignIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { siteConfig } from '@/site.config';
import { usePremium } from '@/hooks/use-premium';
import { usePaddle } from '@/hooks/use-paddle';
import { card, pill, PillInner, PillLink } from '@/components/site/ui';
import { cn } from '@/lib/utils';

const { business } = siteConfig;

const FREE_POINTS = [
  'CGPA, tuition and attendance calculators',
  'Exam routine, calendar and blood donors',
  '3 AI assistant messages an hour',
  '2 resume and 3 cover page exports a month',
];
const PREMIUM_POINTS = [
  'Everything in Free',
  'Unlimited AI assistant messages',
  'Unlimited resume and cover page exports',
  'Unlimited assessment tracking',
  'Exam routine PDF export',
];

function Points({ items, dark }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="flex flex-col gap-3.5">
      {items.map((item) => (
        <li
          key={item}
          className={cn(
            'flex items-start gap-3 text-[15px] leading-6',
            dark ? 'text-white/85' : 'text-ink/85',
          )}
        >
          <span
            className={cn(
              'grid size-6 shrink-0 place-items-center rounded-full',
              dark ? 'bg-mint text-ink' : 'bg-tint text-pine',
            )}
          >
            <HugeiconsIcon icon={Tick02Icon} className="size-3.5" aria-hidden />
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

function Price({ amount, note, dark }: { amount: string; note: string; dark?: boolean }) {
  return (
    <p className="flex items-baseline gap-2">
      <span className="text-[60px] font-medium leading-none tracking-[-0.055em]">{amount}</span>
      <span className={cn('text-[15px]', dark ? 'text-white/60' : 'text-body')}>{note}</span>
    </p>
  );
}

/** The two plans. Premium opens the Paddle checkout. */
export function PlanCards() {
  const { isPremium } = usePremium();
  const { openCheckout, loading } = usePaddle();

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 tab:grid-cols-2">
        <div className={cn(card, 'flex flex-col gap-7 p-7 text-ink')}>
          <div>
            <h3 className="text-[20px] font-medium tracking-[-0.025em]">Free</h3>
            <p className="mt-1.5 text-[15px] text-body">
              Everything a student needs to get started.
            </p>
          </div>
          <Price amount="$0" note="forever" />
          <div className="h-px bg-hair" />
          <Points items={FREE_POINTS} />
          <PillLink href="/tools/cgpa-calculator" tone="light" className="mt-auto w-full">
            Start for free
          </PillLink>
        </div>

        <div className="relative flex flex-col gap-7 rounded-[28px] bg-[radial-gradient(90%_60%_at_100%_0%,rgba(69,194,168,.28),transparent_60%),linear-gradient(160deg,#16332D,#0B1F1B_60%)] p-7 text-white shadow-[0_30px_60px_-34px_rgba(11,31,27,.8)]">
          <span className="absolute right-6 top-6 rounded-full bg-mint px-3 py-1 text-[12px] font-semibold text-ink">
            Lifetime access
          </span>
          <div>
            <h3 className="text-[20px] font-medium tracking-[-0.025em]">Premium</h3>
            <p className="mt-1.5 text-[15px] text-white/65">
              Pay once, use every tool without limits.
            </p>
          </div>
          <Price amount={`$${business.price}`} note={`${business.currency}, one-time`} dark />
          <div className="h-px bg-white/12" />
          <Points items={PREMIUM_POINTS} dark />
          <button
            type="button"
            disabled={isPremium || loading}
            onClick={() => openCheckout()}
            className={cn(
              pill.base,
              pill.size.md,
              pill.tone.brand,
              'mt-auto w-full cursor-pointer from-mint-soft via-mint to-[#1F9A7A] text-ink',
            )}
          >
            <PillInner tone="light">
              {isPremium
                ? "You're on Premium"
                : loading
                  ? 'Opening checkout…'
                  : 'Upgrade to Premium'}
            </PillInner>
          </button>
        </div>
      </div>
      <p className="text-center text-[13px] text-body">
        One-time payment, no subscription. Processed securely by Paddle, our Merchant of Record.
      </p>
    </div>
  );
}

type Row = { label: string; free: string | boolean; premium: string | boolean };

const COMPARISON: Row[] = [
  { label: 'CGPA & tuition calculators', free: true, premium: true },
  { label: 'Exam routine search & view', free: true, premium: true },
  { label: 'Academic calendar & blood donors', free: true, premium: true },
  { label: 'CP leaderboard & hackathons', free: true, premium: true },
  { label: 'AI assistant', free: '3 messages / hour', premium: 'Unlimited' },
  { label: 'Resume builder PDF export', free: '2 / month', premium: 'Unlimited' },
  { label: 'Cover page generator export', free: '3 / month', premium: 'Unlimited' },
  { label: 'Assessment tracking', free: 'Up to 5 courses', premium: 'Unlimited' },
  { label: 'Exam routine PDF export', free: false, premium: true },
  { label: 'Ad-free experience', free: false, premium: 'Coming soon' },
  { label: 'Priority access to new tools', free: false, premium: true },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true)
    return <HugeiconsIcon icon={Tick02Icon} className="mx-auto size-[18px] text-pine" aria-label="Included" />;
  if (value === false)
    return <HugeiconsIcon icon={MinusSignIcon} className="mx-auto size-[18px] text-ink/30" aria-label="Not included" />;
  return value;
}

export function PlanComparison() {
  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-hidden rounded-[28px] border border-hair">
        <table className="w-full table-fixed text-[14px] text-ink tab:text-[15px]">
          <thead className="bg-stage">
            <tr>
              <th
                scope="col"
                className="w-[44%] px-4 py-4 text-left font-semibold tab:w-1/2 tab:px-7"
              >
                Features
              </th>
              <th scope="col" className="px-2 py-4 text-center font-semibold">
                Free
              </th>
              <th scope="col" className="bg-tint px-2 py-4 text-center font-semibold">
                Premium
              </th>
            </tr>
          </thead>
          <tbody>
            {COMPARISON.map((row) => (
              <tr key={row.label} className="border-t border-hair">
                <th scope="row" className="px-4 py-[18px] text-left font-normal tab:px-7">
                  {row.label}
                </th>
                <td className="px-2 py-[18px] text-center">
                  <Cell value={row.free} />
                </td>
                <td className="bg-tint/45 px-2 py-[18px] text-center">
                  <Cell value={row.premium} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-center text-[14px] text-body">
        Premium is a one-time purchase with no recurring charges. See our{' '}
        <Link href="/refund-policy" className="font-medium text-pine underline underline-offset-3">
          Refund Policy
        </Link>{' '}
        and{' '}
        <Link href="/terms" className="font-medium text-pine underline underline-offset-3">
          Terms of Service
        </Link>{' '}
        for refund details.
      </p>
    </div>
  );
}
