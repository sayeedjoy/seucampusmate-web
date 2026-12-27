'use client';

import { useMemo, useState } from 'react';
import { CourseList, CourseListLabels } from '@/components/course-catalog/course-list';
import { CourseSearch } from '@/components/course-catalog/course-search';
import { StickyToolbar, useResultsInView } from '@/components/course-catalog/sticky-toolbar';
import { Message, rise, Segmented, ToolButton, ToolPage } from '@/components/tools/kit';
import { type CatalogData, type Course } from './types';

const CATEGORIES = [
  { id: 'core', label: 'Core' },
  { id: 'electives-a', label: 'Elective A' },
  { id: 'electives-b', label: 'Elective B' },
] as const;

type CategoryId = (typeof CATEGORIES)[number]['id'];

const matches = (course: Course, query: string) =>
  course.code.toLowerCase().includes(query) ||
  course.title.toLowerCase().includes(query) ||
  course.topics?.some((topic) => topic.toLowerCase().includes(query));

export function CourseCatalogClient({ data }: { data: CatalogData }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryId>('core');
  const query = search.toLowerCase().trim();
  const results = useResultsInView<HTMLDivElement>(`${category} ${query}`);

  const byCategory = useMemo<Record<CategoryId, Course[]>>(
    () => ({
      core: data.course_catalog,
      'electives-a': data.electives.group_A_without_lab,
      'electives-b': data.electives.group_B_with_lab,
    }),
    [data],
  );
  const titles = useMemo(
    () => new Map(data.course_catalog.map((course) => [course.code, course.title])),
    [data],
  );
  const found = useMemo(() => {
    const filter = (id: CategoryId) =>
      query ? byCategory[id].filter((course) => matches(course, query)) : byCategory[id];
    return {
      core: filter('core'),
      'electives-a': filter('electives-a'),
      'electives-b': filter('electives-b'),
    };
  }, [byCategory, query]);

  const courses = found[category];
  const elsewhere = CATEGORIES.filter(({ id }) => id !== category && found[id].length > 0);

  return (
    <ToolPage
      title="Course catalog"
      text="Look up course credits, prerequisites and topics. Elective A is theory only, Elective B comes with a lab."
    >
      <div className={rise}>
        <StickyToolbar className="border-b border-border pb-3 sm:pb-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <Segmented
              label="Course group"
              options={CATEGORIES.map(({ id, label }) => ({
                value: id,
                label,
                count: found[id].length,
              }))}
              value={category}
              onChange={setCategory}
              className="w-full max-sm:[&_.truncate]:px-1 max-sm:[&_.truncate]:text-sm sm:w-[372px]"
            />
            <CourseSearch
              value={search}
              onChange={setSearch}
              placeholder="Code, title or topic"
              className="min-w-0 flex-1 sm:ml-auto sm:max-w-80"
            />
          </div>
          <CourseListLabels />
        </StickyToolbar>

        <p role="status" className="sr-only">
          {query && CATEGORIES.map(({ id, label }) => `${found[id].length} in ${label}`).join(', ')}
        </p>

        <div
          ref={results}
          className="scroll-mt-[202px] sm:scroll-mt-[182px] desk:scroll-mt-[176px]"
        >
          {courses.length > 0 ? (
            <CourseList key={category} courses={courses} query={query} titles={titles} />
          ) : (
            <Message
              className="mt-6"
              title={`Nothing in ${CATEGORIES.find(({ id }) => id === category)?.label} matches “${search.trim()}”`}
              text={
                elsewhere.length > 0
                  ? 'There are matches in another group.'
                  : 'Check the spelling, or try part of the code or title.'
              }
              action={
                <div className="flex flex-wrap justify-center gap-2.5">
                  {elsewhere.map(({ id, label }) => (
                    <ToolButton key={id} onClick={() => setCategory(id)}>
                      Show {found[id].length} in {label}
                    </ToolButton>
                  ))}
                  <ToolButton
                    tone={elsewhere.length > 0 ? 'raised' : 'primary'}
                    onClick={() => setSearch('')}
                  >
                    Clear search
                  </ToolButton>
                </div>
              }
            />
          )}
        </div>
      </div>
    </ToolPage>
  );
}
