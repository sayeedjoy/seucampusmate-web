import { ArrowUpRight } from 'lucide-react';
import type { RankedUser } from '@/hooks/use-leaderboard-data';
import { tierOf } from '@/lib/cp/tiers';
import { cn } from '@/lib/utils';
import { PlayerAvatar } from './player-avatar';
import { RatingRail } from './rating-rail';

const DELAYS = ['', 'delay-[50ms]', 'delay-[90ms]'];

export function TopThree({
  users,
  scale,
  intro,
}: {
  users: RankedUser[];
  scale: number;
  intro: string | false;
}) {
  return (
    <ol className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-4">
      {users.map((user, i) => (
        <li
          key={user.handle}
          className={cn(i === 0 && 'col-span-2 lg:col-span-1', intro && [intro, DELAYS[i]])}
        >
          <TopCard user={user} scale={scale} lead={i === 0} />
        </li>
      ))}
    </ol>
  );
}

function TopCard({ user, scale, lead }: { user: RankedUser; scale: number; lead: boolean }) {
  const tier = tierOf(user.currentRating);
  const solved = user.recentSolvedCount ?? 0;
  return (
    <a
      href={user.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group flex h-full flex-col rounded-3xl p-4 text-foreground outline-offset-3 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100 sm:p-6',
        // `dark` gives the leader's card the dark tokens in both themes
        lead
          ? 'dark bg-linear-to-br from-[#12705F] to-[#0A3D34] lg:min-h-72'
          : 'bg-muted dark:bg-card',
      )}
    >
      <span className="flex items-start justify-between">
        <PlayerAvatar
          handle={user.handle}
          src={user.avatarUrl}
          size={lead ? 80 : 56}
          className={cn(lead && 'bg-white/15')}
        />
        <span
          className={cn(
            'font-medium leading-none tracking-[-0.04em] tabular-nums',
            lead ? 'text-[40px] text-mint-soft' : 'text-[28px] text-muted-foreground',
          )}
        >
          <span className="sr-only">Place </span>
          {user.place}
        </span>
      </span>

      <span
        className={cn(
          'mt-auto flex flex-col gap-3 pt-8',
          lead && 'sm:flex-row sm:items-end sm:justify-between sm:gap-6',
        )}
      >
        <span className="min-w-0">
          <span
            className={cn(
              'flex items-center gap-1 font-medium tracking-[-0.03em]',
              lead ? 'text-[28px] leading-tight' : 'text-lg leading-snug sm:text-xl',
            )}
          >
            <span className="truncate">{user.handle}</span>
            <ArrowUpRight
              aria-hidden="true"
              className="size-[0.8em] shrink-0 opacity-0 transition-opacity duration-150 group-hover:opacity-60 group-focus-visible:opacity-60"
            />
          </span>
          <span className={cn('block text-sm', lead ? 'text-white/80' : tier.text)}>
            {tier.title}
          </span>
        </span>
        <span
          className={cn(
            'block font-medium leading-[0.85] tracking-[-0.05em] tabular-nums',
            lead ? 'text-[72px] sm:text-[88px]' : 'text-[40px] sm:text-5xl',
          )}
        >
          <span className="sr-only">Rating </span>
          {user.currentRating || '–'}
        </span>
      </span>

      <RatingRail
        current={user.currentRating}
        peak={user.maxRating}
        scale={scale}
        className={cn('mt-5', lead && 'bg-white/15')}
      />
      <span
        className={cn(
          'mt-3 flex flex-wrap justify-between gap-x-3 text-sm tabular-nums',
          lead ? 'text-white/80' : 'text-muted-foreground',
        )}
      >
        <span>Peak {user.maxRating || '–'}</span>
        <span>
          {solved} solved<span className="sr-only"> in the last 3 months</span>
        </span>
      </span>
    </a>
  );
}
