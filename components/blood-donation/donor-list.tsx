import { Phone } from 'lucide-react';
import { useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { focus, ToolButton } from '@/components/tools/kit';
import type { BloodDonor } from '@/lib/blood-donor-types';
import { cn } from '@/lib/utils';
import { NumberCheck } from './number-check';

const PAGE = 20;

export const groupLabel = (group: string) => group.replace('-', '−');
export const spokenGroup = (group: string) =>
  group.replace('+', ' positive').replace('-', ' negative');

const columns =
  'grid items-center gap-x-2.5 px-0.5 grid-cols-[2.5rem_minmax(0,1fr)_auto] sm:gap-x-5 sm:px-4 sm:grid-cols-[3.25rem_minmax(0,1fr)_15.5rem] lg:grid-cols-[3.25rem_minmax(0,1fr)_minmax(0,14rem)_15.5rem]';

export function DonorList({ donors }: { donors: BloodDonor[] }) {
  const [visible, setVisible] = useState(PAGE);
  const left = donors.length - visible;

  return (
    <>
      <ul className="border-t border-border">
        {donors.slice(0, visible).map((donor) => (
          <DonorRow key={donor.id} donor={donor} />
        ))}
      </ul>
      {left > 0 && (
        <div className="mt-6 flex justify-center">
          <ToolButton tone="soft" onClick={() => setVisible(visible + PAGE)}>
            Show {Math.min(PAGE, left)} more
          </ToolButton>
        </div>
      )}
    </>
  );
}

function DonorRow({ donor }: { donor: BloodDonor }) {
  const [checking, setChecking] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const call = useRef<HTMLAnchorElement>(null);
  const last = lastDonation(donor.last_donate_date);
  const tel = `tel:${donor.phone_number}`;

  return (
    <li className={cn(columns, 'min-h-19 border-b border-border py-2.5')}>
      <span className="text-xl font-medium tracking-[-0.03em] text-destructive sm:text-2xl">
        <span aria-hidden="true">{groupLabel(donor.blood_group)}</span>
        <span className="sr-only">{spokenGroup(donor.blood_group)}</span>
      </span>

      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-10">
          <AvatarImage src={donor.profile_pic_url || undefined} alt="" />
          <AvatarFallback className="bg-accent font-medium text-accent-foreground">
            {initials(donor.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="line-clamp-2 font-medium leading-snug tracking-[-0.01em] [overflow-wrap:anywhere]">
            {donor.name}
          </p>
          {revealed && (
            <a
              href={tel}
              className={cn('block rounded font-medium text-primary tabular-nums sm:hidden', focus)}
            >
              {donor.phone_number}
            </a>
          )}
          <p
            className={cn(
              'text-sm leading-snug text-muted-foreground',
              revealed && 'max-sm:hidden',
            )}
          >
            <span className="lg:hidden">{last}</span>
            <span className="hidden text-primary lg:inline">Can donate now</span>
          </p>
        </div>
      </div>

      <p className="hidden text-muted-foreground lg:block">{last}</p>

      <div className="flex items-center justify-end gap-4">
        {revealed ? (
          <>
            <span className="font-medium tabular-nums max-sm:hidden">{donor.phone_number}</span>
            <ToolButton asChild className="max-sm:w-11 max-sm:px-0">
              <a ref={call} href={tel} aria-label={`Call ${donor.name}`}>
                <Phone aria-hidden="true" />
                <span className="max-sm:hidden">Call</span>
              </a>
            </ToolButton>
          </>
        ) : (
          <ToolButton
            tone="soft"
            onClick={() => setChecking(true)}
            aria-label={`Show ${donor.name}’s number`}
            className="max-sm:w-11 max-sm:px-0"
          >
            <Phone aria-hidden="true" />
            <span className="max-sm:hidden">Show number</span>
          </ToolButton>
        )}
      </div>

      <NumberCheck
        name={donor.name}
        open={checking}
        onOpenChange={setChecking}
        onPass={() => {
          setRevealed(true);
          setChecking(false);
        }}
        onClosed={(e) => {
          if (!call.current) return;
          e.preventDefault();
          call.current.focus();
        }}
      />
    </li>
  );
}

function initials(name: string) {
  return name
    .split(' ')
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

function lastDonation(date: string | null) {
  if (!date) return 'No donation recorded';
  const days = Math.ceil(Math.abs(Date.now() - new Date(date).getTime()) / 86_400_000);
  const ago = (n: number, unit: string) => `Donated ${n} ${unit}${n === 1 ? '' : 's'} ago`;
  if (days === 1) return 'Donated yesterday';
  if (days < 7) return ago(days, 'day');
  if (days < 30) return ago(Math.ceil(days / 7), 'week');
  if (days < 365) return ago(Math.ceil(days / 30), 'month');
  return ago(Math.ceil(days / 365), 'year');
}

export function DonorListSkeleton() {
  const block = 'rounded-full bg-muted dark:bg-card';
  return (
    <div
      aria-hidden="true"
      className="animate-pulse border-t border-border motion-reduce:animate-none"
    >
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} className={cn(columns, 'h-19 border-b border-border')}>
          <div className={cn(block, 'h-6 w-9')} />
          <div className="flex items-center gap-3">
            <div className={cn(block, 'size-10')} />
            <div className={cn(block, 'h-4 w-32')} />
          </div>
          <div className={cn(block, 'hidden h-4 w-36 lg:block')} />
          <div className={cn(block, 'ml-auto h-11 w-11 sm:w-36')} />
        </div>
      ))}
    </div>
  );
}
