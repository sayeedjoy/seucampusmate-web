import { focus } from '@/components/tools/kit';
import { cn } from '@/lib/utils';
import type { Semester } from './types';

/** Credits per semester at a glance. Each one links to its semester further down. */
export function CreditOverview({
  semesters,
  shown,
  onJump,
}: {
  semesters: Semester[];
  shown: ReadonlySet<number>;
  onJump: (semester: number) => void;
}) {
  const most = Math.max(...semesters.map((s) => s.total_credits));
  return (
    <nav aria-label="Credits per semester">
      <p className="text-sm text-muted-foreground">Credits per semester</p>
      <ol className="-mx-1 mt-1 grid grid-cols-6 lg:grid-cols-12">
        {semesters.map(({ semester, total_credits }) => (
          <li key={semester}>
            <a
              href={`#semester-${semester}`}
              onClick={() => onJump(semester)}
              className={cn('group block rounded-lg px-1 py-2.5 text-sm', focus)}
            >
              <span aria-hidden="true" className="block h-2 rounded-full bg-muted dark:bg-card">
                <span
                  style={{ width: `${(total_credits / most) * 100}%` }}
                  className={cn(
                    'block h-full rounded-full transition-colors duration-150',
                    shown.has(semester) ? 'bg-primary' : 'bg-muted-foreground/40',
                  )}
                />
              </span>
              <span className="mt-2.5 flex flex-wrap gap-x-2">
                <span className="text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
                  <span aria-hidden="true">Sem</span>
                  <span className="sr-only">Semester</span> {semester}
                </span>
                <span className="font-medium tabular-nums">
                  {total_credits}
                  <span className="sr-only"> credits</span>
                </span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
