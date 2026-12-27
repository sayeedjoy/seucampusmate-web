'use client';

import { RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { focus, Message, panelTitle, ToolButton } from '@/components/tools/kit';
import { SearchField } from '@/components/tools/search-field';
import {
  BLOOD_GROUPS,
  type BloodDonor,
  type BloodDonorResponse,
  type BloodGroup,
} from '@/lib/blood-donor-types';
import { cn } from '@/lib/utils';
import { DonorList, DonorListSkeleton, groupLabel, spokenGroup } from './donor-list';

const API_URL =
  process.env.NEXT_PUBLIC_BLOOD_DONORS_API_URL ||
  'https://apppulse.dev/backend/api/blood_donors_list.php';

async function fetchDonors() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const result: BloodDonorResponse = await response.json();
  if (!result.success) throw new Error(result.message);
  return result.data.donors;
}

export function DonorDirectory() {
  const [donors, setDonors] = useState<BloodDonor[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [groups, setGroups] = useState<BloodGroup[]>([]);
  const [query, setQuery] = useState('');

  const load = () =>
    fetchDonors()
      .then(setDonors, () => setFailed(true))
      .finally(() => setLoading(false));

  const reload = () => {
    setLoading(true);
    setFailed(false);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  const available = useMemo(() => donors?.filter((donor) => donor.can_donate), [donors]);
  const shown = useMemo(
    () =>
      available?.filter(
        (donor) =>
          (groups.length === 0 || groups.includes(donor.blood_group as BloodGroup)) &&
          (donor.name.toLowerCase().includes(query.toLowerCase()) ||
            donor.phone_number.includes(query)),
      ),
    [available, groups, query],
  );

  if (!available && failed) {
    return (
      <Message
        title="Couldn’t load the donors"
        text="Check your connection and try again."
        action={
          <ToolButton onClick={reload}>
            <RefreshCw aria-hidden="true" />
            Try again
          </ToolButton>
        }
      />
    );
  }

  const chosen = groups.map(groupLabel).join(' or ');
  const filtering = groups.length > 0 || query !== '';
  const clear = () => {
    setGroups([]);
    setQuery('');
  };

  return (
    <div>
      <GroupPicker
        donors={available}
        selected={groups}
        onToggle={(group) =>
          setGroups((now) =>
            now.includes(group) ? now.filter((g) => g !== group) : [...now, group],
          )
        }
      />

      <div className="mt-4 flex items-center gap-2.5">
        <SearchField
          value={query}
          onChange={setQuery}
          label="Search by name or phone number"
          placeholder="Name or phone number"
          className="flex-1 sm:max-w-96"
        />
        <ToolButton
          tone="soft"
          onClick={reload}
          disabled={loading}
          aria-label="Refresh donors"
          className="ml-auto max-sm:w-11 max-sm:px-0"
        >
          <RefreshCw
            aria-hidden="true"
            className={cn(loading && donors && 'animate-spin [animation-duration:700ms]')}
          />
          <span className="max-sm:hidden">Refresh</span>
        </ToolButton>
      </div>

      <div className="mt-8 flex min-h-11 items-center justify-between gap-x-4">
        <p role="status" className={cn(failed && 'text-destructive')}>
          {failed
            ? 'Couldn’t refresh. This list may be out of date.'
            : shown
              ? `${shown.length} ${chosen && `${chosen} `}${shown.length === 1 ? 'donor' : 'donors'} can donate now`
              : 'Loading donors'}
        </p>
        {filtering && (
          <ToolButton tone="soft" onClick={clear}>
            Clear
          </ToolButton>
        )}
      </div>

      <div className="mt-3">
        {!shown ? (
          <DonorListSkeleton />
        ) : shown.length > 0 ? (
          <DonorList donors={shown} />
        ) : filtering ? (
          <Message
            title={query ? `No donor matches “${query}”` : `No ${chosen} donor can donate now`}
            text={
              query && chosen
                ? `Only ${chosen} donors were searched. Clear the filters to search everyone.`
                : query
                  ? 'Check the spelling, or try part of the name.'
                  : 'Ask a doctor which other groups are compatible, then choose one of those.'
            }
            action={<ToolButton onClick={clear}>Show every donor</ToolButton>}
          />
        ) : (
          <Message
            title="Nobody can donate right now"
            text="Donors appear here once enough time has passed since their last donation."
          />
        )}
      </div>

      <section className="mt-12 max-w-2xl">
        <h2 className={panelTitle}>Before you call</h2>
        <p className="mt-2 text-pretty text-muted-foreground">
          This directory is for emergencies only. Always have the hospital confirm the blood type is
          compatible before a transfusion.
        </p>
      </section>
    </div>
  );
}

function GroupPicker({
  donors,
  selected,
  onToggle,
}: {
  donors?: BloodDonor[];
  selected: BloodGroup[];
  onToggle: (group: BloodGroup) => void;
}) {
  return (
    <div role="group" aria-label="Blood group" className="grid grid-cols-4 gap-2 lg:grid-cols-8">
      {BLOOD_GROUPS.map((group) => {
        const count = donors?.filter((donor) => donor.blood_group === group).length;
        const on = selected.includes(group);
        return (
          <button
            key={group}
            type="button"
            aria-pressed={on}
            aria-label={`${spokenGroup(group)}${count === undefined ? '' : `, ${count} available`}`}
            onClick={() => onToggle(group)}
            className={cn(
              'flex h-22 cursor-pointer flex-col items-center justify-center rounded-2xl transition-[scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100 sm:h-26',
              on
                ? 'bg-destructive text-background'
                : 'bg-muted hover:bg-destructive/10 dark:bg-card dark:hover:bg-destructive/15',
              focus,
            )}
          >
            <span
              className={cn(
                'text-[28px] font-medium leading-none tracking-[-0.04em] sm:text-[34px]',
                !on && 'text-destructive',
              )}
            >
              {groupLabel(group)}
            </span>
            <span className={cn('mt-2 h-5 text-sm tabular-nums', !on && 'text-muted-foreground')}>
              {count !== undefined && `${count} ${count === 1 ? 'donor' : 'donors'}`}
            </span>
          </button>
        );
      })}
    </div>
  );
}
