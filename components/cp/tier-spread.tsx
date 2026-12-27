import { TIERS, tierOf } from '@/lib/cp/tiers';
import type { CFUser } from '@/lib/cp/types';
import { cn } from '@/lib/utils';

/** How the whole board splits across Codeforces titles. Doubles as the colour key for the list. */
export function TierSpread({ users }: { users: CFUser[] }) {
  const groups = TIERS.map((tier) => ({
    ...tier,
    count: users.filter((user) => tierOf(user.currentRating) === tier).length,
  })).filter((group) => group.count > 0);

  return (
    <div>
      <div className="flex h-2 gap-1" aria-hidden="true">
        {groups.map((group) => (
          <span
            key={group.title}
            className={cn('min-w-2 rounded-full', group.bg)}
            style={{ flexGrow: group.count, flexBasis: 0 }}
          />
        ))}
      </div>
      <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
        {groups.map((group) => (
          <li key={group.title} className="flex items-center gap-2">
            <span className={cn('size-2 rounded-full', group.bg)} aria-hidden="true" />
            {group.title}
            <span className="font-medium tabular-nums text-foreground">{group.count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
