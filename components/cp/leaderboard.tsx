'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLeaderboardData } from '@/hooks/use-leaderboard-data';
import { cn } from '@/lib/utils';
import { LeaderboardToolbar } from './leaderboard-toolbar';
import { PlayerList } from './player-list';
import { TierSpread } from './tier-spread';
import { TopThree } from './top-three';

const RISE =
  'animate-in fade-in slide-in-from-bottom-2 fill-mode-backwards duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:slide-in-from-bottom-0';

function formatAge(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return hours < 24 ? `${hours}h ago` : `${Math.floor(hours / 24)}d ago`;
}

export function Leaderboard() {
  const [activeOnly, setActiveOnly] = useState(true);
  const [query, setQuery] = useState('');
  // The entrance plays once. Searching and filtering afterwards must feel instant.
  const [entering, setEntering] = useState(true);
  const { data, loading, refreshing, error, users, activeCount, handleRefresh, retry } =
    useLeaderboardData({ activeOnly, query });

  if (!data) {
    return loading ? (
      <LoadingSkeleton />
    ) : (
      <Message
        title="The leaderboard didn’t load"
        text={error || 'Something went wrong on our side.'}
        action="Try again"
        onAction={retry}
      />
    );
  }

  if (data.users.length === 0) {
    return (
      <Message
        title="Nobody is on the board yet"
        text="Rankings appear here once Codeforces handles are added."
      />
    );
  }

  const searching = query.trim() !== '';
  const featured = !searching && users.length >= 3 ? users.slice(0, 3) : [];
  const rest = users.slice(featured.length);
  const scale = Math.max(
    1,
    ...data.users.map((user) => Math.max(user.maxRating, user.currentRating)),
  );

  const status = refreshing
    ? 'Checking every handle on Codeforces. This can take a minute.'
    : error ||
      `Updated ${formatAge(data.cacheAge)}${data.stale ? ', Codeforces is not responding' : ''}`;

  return (
    <div>
      <div className={cn(entering && RISE)}>
        <TierSpread users={data.users} />
        <div className="mt-10">
          <LeaderboardToolbar
            activeOnly={activeOnly}
            onActiveOnlyChange={setActiveOnly}
            activeCount={activeCount}
            totalCount={data.users.length}
            query={query}
            onQueryChange={setQuery}
            onRefresh={handleRefresh}
            refreshing={refreshing}
          />
        </div>
        <div className="mb-6 mt-3.5 flex flex-wrap justify-between gap-x-6 gap-y-1 text-sm text-muted-foreground">
          <p>Active means at least one problem solved in the last 3 months.</p>
          <p role="status" className={cn(error && !refreshing && 'text-destructive')}>
            {status}
          </p>
        </div>
      </div>

      <p role="status" className="sr-only">
        {searching && `${users.length} ${users.length === 1 ? 'handle' : 'handles'} found`}
      </p>

      {featured.length > 0 && <TopThree users={featured} scale={scale} intro={entering && RISE} />}

      <div
        className={cn(featured.length > 0 && 'mt-8', entering && [RISE, 'delay-[120ms]'])}
        onAnimationEnd={(e) => e.target === e.currentTarget && setEntering(false)}
      >
        {rest.length > 0 && <PlayerList users={rest} scale={scale} />}
        {users.length === 0 &&
          (activeOnly ? (
            <Message
              title={
                searching
                  ? `No active handle matches “${query.trim()}”`
                  : 'Nobody is active right now'
              }
              text={
                searching
                  ? 'They may not have solved anything in the last 3 months.'
                  : 'No one on the board has solved a problem in the last 3 months.'
              }
              action={searching ? 'Search everyone' : 'Show everyone'}
              onAction={() => setActiveOnly(false)}
            />
          ) : (
            <Message
              title={`No handle matches “${query.trim()}”`}
              text="Check the spelling, or try part of the handle."
              action="Clear search"
              onAction={() => setQuery('')}
            />
          ))}
      </div>
    </div>
  );
}

function Message({
  title,
  text,
  action,
  onAction,
}: {
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-muted px-6 py-14 text-center dark:bg-card">
      <h2 className="max-w-full text-xl font-medium tracking-[-0.03em] [overflow-wrap:anywhere]">
        {title}
      </h2>
      <p className="mt-1.5 max-w-sm text-pretty text-muted-foreground">{text}</p>
      {action && (
        <Button
          onClick={onAction}
          className="mt-6 h-11 rounded-full px-5 text-[15px] transition-[scale,background-color] duration-150 active:scale-[0.97]"
        >
          {action}
        </Button>
      )}
    </div>
  );
}

/** Same blocks and heights as the loaded board, so nothing jumps when data arrives. */
function LoadingSkeleton() {
  const block = 'rounded-full bg-muted dark:bg-card';
  return (
    <div role="status" className="animate-pulse">
      <span className="sr-only">Loading the leaderboard</span>
      <div className={cn(block, 'h-2')} />
      <div className={cn(block, 'mt-3.5 h-5 w-64')} />
      <div className="mt-10 flex flex-wrap gap-2.5">
        <div className={cn(block, 'h-11 w-full sm:w-64')} />
        <div className={cn(block, 'h-11 flex-1 sm:ml-auto sm:max-w-72')} />
        <div className={cn(block, 'h-11 w-11 sm:w-[117px]')} />
      </div>
      <div className={cn(block, 'mb-6 mt-3.5 h-5 w-72')} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-4">
        <div className="col-span-2 h-[376px] rounded-3xl bg-muted sm:h-[350px] lg:col-span-1 dark:bg-card" />
        <div className="h-[315px] rounded-3xl bg-muted sm:h-[350px] dark:bg-card" />
        <div className="h-[315px] rounded-3xl bg-muted sm:h-[350px] dark:bg-card" />
      </div>
      <div className="mt-8 border-t border-border sm:mt-[62px]">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex h-17 items-center gap-3 border-b border-border px-3 sm:px-4">
            <div className={cn(block, 'size-10')} />
            <div className={cn(block, 'h-4 w-40')} />
          </div>
        ))}
      </div>
    </div>
  );
}
