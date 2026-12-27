import { Fragment } from 'react';
import { focus, panel, panelTitle } from '@/components/tools/kit';
import { cn } from '@/lib/utils';
import type { Course, Semester } from './types';

export type CourseIndex = ReadonlyMap<string, { title: string; semester: number }>;

export function SemesterPanel({
  semester: { semester, total_credits, courses },
  index,
  onJump,
}: {
  semester: Semester;
  index: CourseIndex;
  onJump: (semester: number) => void;
}) {
  return (
    <section
      id={`semester-${semester}`}
      aria-labelledby={`semester-${semester}-title`}
      className={cn(panel, 'scroll-mt-[250px] pb-2 sm:scroll-mt-[196px] sm:pb-3')}
    >
      <div className="flex items-baseline justify-between gap-4 pb-2">
        <h3 id={`semester-${semester}-title`} className={panelTitle}>
          Semester {semester}
        </h3>
        <p className="text-sm tabular-nums text-muted-foreground">{total_credits} credits</p>
      </div>
      <ul className="divide-y divide-border">
        {courses.map((course) => (
          <li
            key={course.code}
            id={course.code.replace(/\s+/g, '-')}
            className="group scroll-mt-[270px] py-3 sm:scroll-mt-[220px]"
          >
            <p className="flex justify-between gap-4 font-medium tracking-[-0.01em]">
              <span className="text-pretty underline-offset-4 group-target:text-primary group-target:underline">
                {course.title}
              </span>
              <span className="tabular-nums">
                {course.credits}
                <span className="sr-only"> {course.credits === 1 ? 'credit' : 'credits'}</span>
              </span>
            </p>
            <p className="mt-0.5 flex flex-wrap justify-between gap-x-4 text-sm text-muted-foreground">
              <span className="tabular-nums text-foreground">{course.code}</span>
              <Prerequisite value={course.prerequisite} index={index} onJump={onJump} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Prerequisite({
  value,
  index,
  onJump,
}: {
  value: Course['prerequisite'];
  index: CourseIndex;
  onJump: (semester: number) => void;
}) {
  if (value === 'Nil') return <span>No prerequisite</span>;
  if (value === 'Varies') return <span>Depends on the elective</span>;
  return (
    <span>
      Needs{' '}
      {value.split(', ').map((part, i) => {
        const course = index.get(part);
        return (
          <Fragment key={part}>
            {i > 0 && ', '}
            {course ? (
              <a
                href={`#${part}`}
                onClick={() => onJump(course.semester)}
                title={`${course.title}, semester ${course.semester}`}
                className={cn(
                  'rounded-sm font-medium tabular-nums text-primary underline-offset-4 hover:underline',
                  focus,
                )}
              >
                {part}
              </a>
            ) : (
              part.toLowerCase()
            )}
          </Fragment>
        );
      })}
    </span>
  );
}
