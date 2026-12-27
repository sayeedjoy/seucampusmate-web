'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { CourseSearch } from '@/components/course-catalog/course-search';
import { StickyToolbar, useResultsInView } from '@/components/course-catalog/sticky-toolbar';
import { Message, rise, Segmented, ToolButton, ToolPage } from '@/components/tools/kit';
import { CreditOverview } from './credit-overview';
import { SemesterPanel, type CourseIndex } from './semester-panel';
import type { CurriculumData, Semester } from './types';

const SEMESTERS_PER_YEAR = 3;
const YEARS = [
  { value: 'all', label: 'All' },
  { value: '1', label: 'Year 1' },
  { value: '2', label: 'Year 2' },
  { value: '3', label: 'Year 3' },
  { value: '4', label: 'Year 4' },
] as const;

type YearFilter = (typeof YEARS)[number]['value'];

const yearOf = ({ semester }: Semester) => String(Math.ceil(semester / SEMESTERS_PER_YEAR));
const creditsIn = (semesters: Semester[]) =>
  semesters.flatMap((s) => s.courses).reduce((sum, course) => sum + course.credits, 0);

export function CurriculumClient({ curriculum }: { curriculum: CurriculumData }) {
  const { semesters } = curriculum;
  const [search, setSearch] = useState('');
  const [year, setYear] = useState<YearFilter>('all');
  const query = search.toLowerCase().trim();
  const results = useResultsInView<HTMLDivElement>(`${year} ${query}`);

  const index = useMemo<CourseIndex>(
    () =>
      new Map(
        semesters.flatMap(({ semester, courses }) =>
          courses.map(({ code, title }) => [code, { title, semester }] as const),
        ),
      ),
    [semesters],
  );

  const found = useMemo(
    () =>
      semesters
        .filter((semester) => year === 'all' || yearOf(semester) === year)
        .map((semester) => ({
          ...semester,
          courses: semester.courses.filter((course) =>
            [course.code, course.title, course.prerequisite].some((text) =>
              text.toLowerCase().includes(query),
            ),
          ),
        }))
        .filter((semester) => semester.courses.length > 0),
    [semesters, year, query],
  );
  const shown = useMemo(() => new Set(found.map((s) => s.semester)), [found]);
  const count = found.reduce((sum, s) => sum + s.courses.length, 0);

  const clear = () => {
    setSearch('');
    setYear('all');
  };

  // The link's own jump runs right after this, so whatever a filter hides has to be back by then.
  const reveal = (semester: number) => {
    if (query || !shown.has(semester)) flushSync(clear);
  };

  return (
    <ToolPage
      title="CSE curriculum"
      text={`${curriculum.program}. ${curriculum.total_credits} credits over ${curriculum.total_semesters} semesters, with what each course needs first.`}
    >
      <div className={rise}>
        <CreditOverview semesters={semesters} shown={shown} onJump={reveal} />

        <StickyToolbar className="mt-7 pb-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Segmented
              label="Year"
              options={YEARS}
              value={year}
              onChange={setYear}
              className="w-full max-sm:[&_.truncate]:px-1 sm:w-[420px]"
            />
            <CourseSearch
              value={search}
              onChange={setSearch}
              placeholder="Code, title or prerequisite"
              className="min-w-0 flex-1 sm:ml-auto sm:max-w-80"
            />
          </div>
          <p role="status" className="mt-3 text-sm tabular-nums text-muted-foreground">
            {count} {count === 1 ? 'course' : 'courses'}, {creditsIn(found)} credits
          </p>
        </StickyToolbar>

        <div ref={results} className="scroll-mt-[214px] space-y-10 sm:scroll-mt-[164px]">
          {YEARS.map(({ value, label }) => {
            const inYear = found.filter((semester) => yearOf(semester) === value);
            if (inYear.length === 0) return null;
            return (
              <section key={value} aria-label={label}>
                <h2 className="pb-4 pt-3 text-[28px] font-medium leading-tight tracking-[-0.04em]">
                  {label}
                </h2>
                <div className="grid items-start gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
                  {inYear.map((semester) => (
                    <SemesterPanel
                      key={semester.semester}
                      semester={semester}
                      index={index}
                      onJump={reveal}
                    />
                  ))}
                </div>
              </section>
            );
          })}
          {found.length === 0 && (
            <Message
              className="mt-3"
              title={`No course matches “${search.trim()}”`}
              text={
                year === 'all'
                  ? 'Check the spelling, or try part of the code or title.'
                  : `Only year ${year} was searched.`
              }
              action={
                year === 'all' ? (
                  <ToolButton onClick={clear}>Clear search</ToolButton>
                ) : (
                  <div className="flex flex-wrap justify-center gap-2.5">
                    <ToolButton onClick={() => setYear('all')}>Search all years</ToolButton>
                    <ToolButton tone="raised" onClick={clear}>
                      Clear filters
                    </ToolButton>
                  </div>
                )
              }
            />
          )}
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Data sourced from the official CSE Department Course Curriculum PDF.
          </p>
          <ToolButton asChild tone="soft" className="self-start sm:self-auto">
            <Link href="/course-catalog">
              Topics in the course catalog
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </ToolButton>
        </div>
      </div>
    </ToolPage>
  );
}
