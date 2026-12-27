export type Tier = { min: number; title: string; text: string; bg: string };

/** Codeforces titles and their colours, lowest first. Text shades are tuned to stay readable on both themes. */
export const TIERS: Tier[] = [
  {
    min: -Infinity,
    title: 'Unrated',
    text: 'text-muted-foreground',
    bg: 'bg-zinc-300 dark:bg-zinc-600',
  },
  { min: 1, title: 'Newbie', text: 'text-zinc-600 dark:text-zinc-300', bg: 'bg-zinc-400' },
  { min: 1200, title: 'Pupil', text: 'text-green-700 dark:text-green-400', bg: 'bg-green-500' },
  { min: 1400, title: 'Specialist', text: 'text-cyan-700 dark:text-cyan-300', bg: 'bg-cyan-500' },
  { min: 1600, title: 'Expert', text: 'text-blue-700 dark:text-blue-300', bg: 'bg-blue-500' },
  {
    min: 1900,
    title: 'Candidate Master',
    text: 'text-violet-700 dark:text-violet-300',
    bg: 'bg-violet-500',
  },
  { min: 2100, title: 'Master', text: 'text-orange-700 dark:text-orange-300', bg: 'bg-orange-500' },
  {
    min: 2300,
    title: 'International Master',
    text: 'text-orange-700 dark:text-orange-300',
    bg: 'bg-orange-500',
  },
  { min: 2400, title: 'Grandmaster', text: 'text-red-700 dark:text-red-300', bg: 'bg-red-500' },
  {
    min: 2600,
    title: 'International Grandmaster',
    text: 'text-red-700 dark:text-red-300',
    bg: 'bg-red-500',
  },
  {
    min: 3000,
    title: 'Legendary Grandmaster',
    text: 'text-red-700 dark:text-red-300',
    bg: 'bg-red-600',
  },
];

export const tierOf = (rating: number): Tier =>
  TIERS.findLast((tier) => rating >= tier.min) ?? TIERS[0];
