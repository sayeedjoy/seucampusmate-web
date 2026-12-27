'use client';

import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { ResultPanel } from '@/components/calculators/result-panel';
import { panel, panelTitle, rise, ToolButton } from '@/components/tools/kit';
import { cn } from '@/lib/utils';
import { calculateCgpa, type Course, isComplete, MAX_COURSES } from './cgpa';
import { CourseRow, rowGrid } from './course-row';

const blank = (id: number): Course => ({ id, name: '', credit: '', grade: '' });

function prompt(courses: Course[]) {
  if (courses.every((course) => !course.credit && !course.grade)) {
    return 'Choose the credits and grade for each course.';
  }
  const at = courses.findIndex((course) => !isComplete(course));
  const { name, credit, grade } = courses[at];
  const missing = [!credit && 'credits', !grade && 'a grade'].filter(Boolean).join(' and ');
  return `${name.trim() || `Course ${at + 1}`} still needs ${missing}.`;
}

export default function CgpaCalculator() {
  const scope = useId();
  const [courses, setCourses] = useState(() => [blank(1), blank(2)]);
  const [nextId, setNextId] = useState(3);

  const result = calculateCgpa(courses);
  const full = courses.length >= MAX_COURSES;
  const addId = `${scope}-add`;
  const removeId = (course: Course) => `${scope}-remove-${course.id}`;

  const append = (list: Course[], count: number) => {
    setCourses([...list, ...Array.from({ length: count }, (_, i) => blank(nextId + i))]);
    setNextId(nextId + count);
  };

  const remove = (index: number) => {
    const neighbour = courses[index + 1] ?? courses[index - 1];
    const next = courses.length > 2 ? removeId(neighbour) : addId;
    document.getElementById(next)?.focus({ preventScroll: true });
    setCourses(courses.filter((_, i) => i !== index));
  };

  return (
    <div className={cn('grid gap-4 desk:grid-cols-[minmax(0,1fr)_400px] desk:items-start', rise)}>
      <section aria-labelledby={`${scope}-title`} className={panel}>
        <div className="flex items-baseline justify-between gap-4">
          <h2 id={`${scope}-title`} className={panelTitle}>
            Your courses
          </h2>
          <p className="text-sm tabular-nums text-muted-foreground">
            {courses.length} of {MAX_COURSES}
          </p>
        </div>

        <div
          aria-hidden="true"
          className={cn(rowGrid, 'mt-5 mb-2 text-sm text-muted-foreground max-sm:hidden')}
        >
          <span>Name (optional)</span>
          <span>Credits</span>
          <span>Grade</span>
          <span className="text-right">Points</span>
        </div>
        <ul className="flex flex-col max-sm:mt-5 sm:gap-2">
          {courses.map((course, i) => (
            <CourseRow
              key={course.id}
              course={course}
              number={i + 1}
              removeId={removeId(course)}
              onChange={(change) =>
                setCourses((prev) =>
                  prev.map((other) => (other.id === course.id ? { ...other, ...change } : other)),
                )
              }
              onRemove={courses.length > 1 ? () => remove(i) : undefined}
            />
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <ToolButton id={addId} tone="raised" disabled={full} onClick={() => append(courses, 1)}>
            <Plus aria-hidden="true" />
            Add course
          </ToolButton>
          <ToolButton tone="soft" onClick={() => append([], 2)}>
            Clear all
          </ToolButton>
        </div>
      </section>

      <ResultPanel
        label="Your CGPA"
        figure={result && result.cgpa.toFixed(2)}
        placeholder="0.00"
        note={
          result ? (
            <p>
              <span className="font-medium text-foreground">{result.letter}</span>
              <span className="mx-2 text-white/40" aria-hidden="true">
                /
              </span>
              {result.remarks}
            </p>
          ) : (
            <p className="text-pretty">{prompt(courses)}</p>
          )
        }
      >
        <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-mint"
            style={{ width: `${((result?.cgpa ?? 0) / 4) * 100}%` }}
          />
        </div>
        <dl className="mt-6 divide-y divide-white/15 border-t border-white/15 text-[15px]">
          {[
            ['Total credits', result?.credits],
            ['Total grade points', result?.points.toFixed(2)],
            ['Courses', courses.length],
          ].map(([term, value]) => (
            <div key={term} className="flex justify-between gap-4 py-3 last:pb-0">
              <dt className="text-white/80">{term}</dt>
              <dd className="font-medium tabular-nums">{value ?? '–'}</dd>
            </div>
          ))}
        </dl>
      </ResultPanel>
    </div>
  );
}
