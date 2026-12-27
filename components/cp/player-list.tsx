import type { RankedUser } from '@/hooks/use-leaderboard-data';
import { tierOf } from '@/lib/cp/tiers';
import { cn } from '@/lib/utils';
import { PlayerAvatar } from './player-avatar';
import { RatingRail } from './rating-rail';

const columns =
  'grid items-center gap-x-3 px-3 grid-cols-[2rem_minmax(0,1fr)_auto] sm:gap-x-5 sm:px-4 sm:grid-cols-[2.5rem_minmax(0,1fr)_4.5rem_4.5rem_4.5rem] lg:grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,20rem)_4.5rem_4.5rem_4.5rem]';

export function PlayerList({ users, scale }: { users: RankedUser[]; scale: number }) {
  return (
    <div>
      <div
        aria-hidden="true"
        className={cn(columns, 'hidden pb-2.5 text-sm text-muted-foreground sm:grid')}
      >
        <span>#</span>
        <span>Handle</span>
        <span className="hidden lg:block">Current against peak</span>
        <span className="text-right">Rating</span>
        <span className="text-right">Peak</span>
        <span className="text-right">Solved</span>
      </div>
      <ol className="border-t border-border">
        {users.map((user) => (
          <li key={user.handle} className="border-b border-border">
            <PlayerRow user={user} scale={scale} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function PlayerRow({ user, scale }: { user: RankedUser; scale: number }) {
  const tier = tierOf(user.currentRating);
  const solved = user.recentSolvedCount ?? 0;
  const joined = user.registeredHuman.match(/\d{4}$/)?.[0];
  return (
    <a
      href={user.profileUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        columns,
        'min-h-17 py-2.5 -outline-offset-2 transition-colors duration-100 hover:bg-muted/70 focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-ring active:bg-muted',
      )}
    >
      <span className="tabular-nums text-muted-foreground">
        <span className="sr-only">Place </span>
        {user.place}
      </span>
      <span className="flex min-w-0 items-center gap-3">
        <PlayerAvatar handle={user.handle} src={user.avatarUrl} size={40} />
        <span className="min-w-0">
          <span className="block truncate font-medium tracking-[-0.01em]">{user.handle}</span>
          <span className="block truncate text-sm text-muted-foreground">
            <span className={tier.text}>{tier.title}</span>
            {joined && <span className="hidden sm:inline">, joined {joined}</span>}
            {solved > 0 && <span className="sm:hidden">, {solved} solved</span>}
          </span>
        </span>
      </span>
      <RatingRail
        current={user.currentRating}
        peak={user.maxRating}
        scale={scale}
        className="hidden lg:block"
      />
      <span className="text-right tabular-nums">
        <span className="sr-only">Rating </span>
        <span className="block text-lg font-medium tracking-[-0.02em]">
          {user.currentRating || '–'}
        </span>
        <span className="block text-sm text-muted-foreground sm:hidden">
          Peak {user.maxRating || '–'}
        </span>
      </span>
      <span className="hidden text-right tabular-nums text-muted-foreground sm:block">
        <span className="sr-only">Peak </span>
        {user.maxRating || '–'}
      </span>
      <span
        className={cn(
          'hidden text-right tabular-nums sm:block',
          solved ? 'font-medium text-primary' : 'text-muted-foreground',
        )}
      >
        {solved}
        <span className="sr-only"> solved in the last 3 months</span>
      </span>
    </a>
  );
}
