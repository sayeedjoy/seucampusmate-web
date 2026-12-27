'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState, type MouseEvent } from 'react';
import type { Course } from '@/app/course-catalog/types';
import { cn } from '@/lib/utils';

const columns =
  'grid gap-x-4 px-3 grid-cols-[minmax(0,1fr)_1.25rem] sm:px-4 sm:grid-cols-[4.5rem_minmax(0,1.7fr)_minmax(0,1fr)_3.5rem_1.25rem] lg:gap-x-6';

export function CourseListLabels() {
  return (
    <div
      aria-hidden="true"
      className={cn(columns, 'hidden pb-2.5 pt-4 text-sm text-muted-foreground sm:grid')}
    >
      <span>Code</span>
      <span>Title</span>
      <span>Prerequisites</span>
      <span className="text-right">Credits</span>
    </div>
  );
}

export function CourseList({
  courses,
  query,
  titles,
}: {
  courses: Course[];
  query: string;
  titles: ReadonlyMap<string, string>;
}) {
  return (
    <ul>
      {courses.map((course) => (
        <li key={course.code} className="border-b border-border">
          <CourseRow course={course} covers={topicHit(course, query)} titles={titles} />
        </li>
      ))}
    </ul>
  );
}

/** The bit of a topic that matched, for courses whose code and title don't explain the match. */
function topicHit(course: Course, query: string) {
  if (!query || [course.code, course.title].some((s) => s.toLowerCase().includes(query))) return;
  const topic = course.topics?.find((t) => t.toLowerCase().includes(query));
  return topic?.split(/[;,:]\s*/).find((part) => part.toLowerCase().includes(query)) ?? topic;
}

function CourseRow({
  course,
  covers,
  titles,
}: {
  course: Course;
  covers?: string;
  titles: ReadonlyMap<string, string>;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const { code, title, credits, topics = [] } = course;
  const needs = course.prerequisites.filter((p) => p !== 'Nil');
  const named = needs.filter((p) => titles.has(p));

  const row = (
    <>
      <span className="hidden font-medium tabular-nums sm:block">{code}</span>
      <span className="min-w-0">
        <span className="block text-sm text-muted-foreground sm:hidden">
          {code}, {credits} {credits === 1 ? 'credit' : 'credits'}
        </span>
        <span className="block text-pretty font-medium tracking-[-0.01em]">{title}</span>
        {covers && (
          <span className="block text-sm text-muted-foreground [overflow-wrap:anywhere]">
            Covers {covers}
          </span>
        )}
        {needs.length > 0 && (
          <span className="block text-sm text-muted-foreground sm:hidden">
            Prerequisite: {needs.join(', ')}
          </span>
        )}
      </span>
      <span
        className={cn(
          'hidden text-[15px] tabular-nums sm:block',
          needs.length === 0 && 'text-muted-foreground',
        )}
      >
        <span className="sr-only">Prerequisites: </span>
        {needs.join(', ') || 'None'}
      </span>
      <span className="hidden text-right tabular-nums sm:block">
        {credits}
        <span className="sr-only"> {credits === 1 ? 'credit' : 'credits'}</span>
      </span>
    </>
  );
  const rowClass = cn(
    columns,
    'min-h-11 w-full items-center py-2.5 text-left sm:items-baseline sm:py-3.5',
  );

  if (topics.length === 0) return <div className={rowClass}>{row}</div>;

  const toggle = (e: MouseEvent) => {
    // A click with no pointer came from the keyboard, which should not wait on a transition.
    setInstant(e.detail === 0);
    setOpen(!open);
  };

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        className={cn(
          rowClass,
          'cursor-pointer -outline-offset-2 transition-colors duration-100 hover:bg-muted/70 focus-visible:rounded-xl focus-visible:outline-2 focus-visible:outline-ring active:bg-muted dark:hover:bg-card dark:active:bg-card',
        )}
      >
        {row}
        <ChevronDown
          aria-hidden="true"
          className={cn(
            'size-5 self-center text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
            open && 'rotate-180',
            instant && 'transition-none',
          )}
        />
      </button>
      <div
        id={id}
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0',
          instant && 'transition-none',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className={columns}>
            <div className="max-w-[68ch] pb-6 pt-1 sm:col-span-3 sm:col-start-2">
              <ul className="list-disc space-y-1.5 pl-4.5 text-[15px] leading-normal marker:text-muted-foreground/60">
                {topics.map((topic, i) => (
                  <li key={i} className="[overflow-wrap:anywhere]">
                    {topic}
                  </li>
                ))}
              </ul>
              {named.length > 0 && (
                <p className="mt-4 text-sm text-muted-foreground">
                  Take first: {named.map((p) => `${p} ${titles.get(p)}`).join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
