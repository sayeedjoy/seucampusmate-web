'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { panel, panelTitle, rise, ToolButton } from '@/components/tools/kit';
import { useFeatureGate } from '@/hooks/use-premium';
import { type Course, type CourseComponents, DEFAULT_COMPONENTS } from '@/lib/marks';
import { cn } from '@/lib/utils';
import { CourseDialog, type CourseDraft } from './course-dialog';
import { CoursePanel } from './course-panel';
import { FinalTarget } from './final-target';

const STORAGE_KEY = 'marks-tracker:courses:v1';

function loadCourses(): Course[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return (raw && (JSON.parse(raw) as Course[])) || [];
  } catch {
    return [];
  }
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const emptyDraft = (): CourseDraft => ({
  name: '',
  components: { ...DEFAULT_COMPONENTS },
  targetGrade: 'A+',
});

type Removal = { kind: 'course'; course: Course } | { kind: 'all' };

const noSubscription = () => () => {};

/** The server can't read browser storage, so the courses only render once the page is live. */
export function MarksTracker() {
  const live = useSyncExternalStore(
    noSubscription,
    () => true,
    () => false,
  );
  return live ? <Courses /> : <LoadingSkeleton />;
}

function Courses() {
  const [courses, setCourses] = useState(loadCourses);
  const [draft, setDraft] = useState(emptyDraft);
  const [editing, setEditing] = useState(false);
  const [removal, setRemoval] = useState<Removal>({ kind: 'all' });
  const [confirming, setConfirming] = useState(false);
  const marksGate = useFeatureGate('marksTracker');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
  }, [courses]);

  const openCreate = () => {
    if (!marksGate.requireAccess(courses.length)) return;
    setDraft(emptyDraft());
    setEditing(true);
  };

  const openEdit = ({ id, name, components, targetGrade }: Course) => {
    setDraft({ id, name, components, targetGrade });
    setEditing(true);
  };

  const save = ({ id, name, components, targetGrade }: CourseDraft) => {
    const fields = { name: name.trim(), components, targetGrade };
    setCourses(
      id
        ? courses.map((c) => (c.id === id ? { ...c, ...fields } : c))
        : [{ id: uid(), ...fields, createdAt: Date.now() }, ...courses],
    );
    setEditing(false);
  };

  const askToRemove = (next: Removal) => {
    setRemoval(next);
    setConfirming(true);
  };

  const remove = () => {
    setCourses(removal.kind === 'all' ? [] : courses.filter((c) => c.id !== removal.course.id));
    setConfirming(false);
  };

  return (
    <div className={rise}>
      {courses.length === 0 ? (
        <EmptyState onAdd={openCreate} />
      ) : (
        <>
          <div className="mb-5 flex items-center gap-1.5 sm:gap-2.5">
            <p role="status" className="mr-auto whitespace-nowrap text-muted-foreground">
              {courses.length === 1 ? '1 course' : `${courses.length} courses`}
            </p>
            <ToolButton
              tone="danger"
              onClick={() => askToRemove({ kind: 'all' })}
              className="max-sm:px-2"
            >
              Clear all
            </ToolButton>
            <ToolButton onClick={openCreate}>
              <Plus aria-hidden="true" />
              Add course
            </ToolButton>
          </div>
          <ul className="grid gap-4">
            {courses.map((course) => (
              <li key={course.id}>
                <CoursePanel
                  course={course}
                  onEdit={() => openEdit(course)}
                  onDelete={() => askToRemove({ kind: 'course', course })}
                />
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">
            Your courses are saved in this browser only.
          </p>
        </>
      )}

      <CourseDialog open={editing} onOpenChange={setEditing} initial={draft} onSave={save} />

      <Dialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent
          role="alertdialog"
          showCloseButton={false}
          className="z-[10000] block rounded-3xl p-5 text-base sm:max-w-md sm:p-6 dark:bg-card"
        >
          <DialogTitle
            className={cn(panelTitle, 'text-left leading-tight [overflow-wrap:anywhere]')}
          >
            {removal.kind === 'all' ? 'Clear all courses?' : `Delete ${removal.course.name}?`}
          </DialogTitle>
          <DialogDescription className="mt-2 text-left text-[15px] text-pretty">
            {removal.kind === 'all'
              ? 'Every course and its marks will be deleted from this browser, ready for a new semester. You can’t undo this.'
              : 'Its marks and target grade will be deleted from this browser. You can’t undo this.'}
          </DialogDescription>
          <div className="mt-6 flex justify-end gap-2.5 max-sm:*:flex-1">
            <ToolButton tone="soft" className="dark:bg-muted" onClick={() => setConfirming(false)}>
              {removal.kind === 'all' ? 'Keep courses' : 'Keep course'}
            </ToolButton>
            <ToolButton
              onClick={remove}
              className="bg-destructive text-background hover:bg-destructive/90"
            >
              {removal.kind === 'all' ? 'Clear all' : 'Delete course'}
            </ToolButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const EXAMPLE: CourseComponents = {
  midterm: { total: 20, obtained: 15 },
  ct: { total: 15, obtained: 11 },
  attendance: { total: 10, obtained: 9 },
  classPerformance: { total: 0, obtained: 0 },
  assignment: { total: 10, obtained: 8 },
  presentation: { total: 15, obtained: 13 },
};

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <section
      className={cn(panel, 'grid gap-x-14 gap-y-8 sm:p-8 lg:grid-cols-2 lg:items-center lg:p-12')}
    >
      <div>
        <h2 className="max-w-[14ch] text-[32px] font-medium leading-[1.08] tracking-[-0.04em] text-balance sm:text-[40px]">
          Add your first course
        </h2>
        <p className="mt-3 max-w-md text-pretty text-muted-foreground">
          Put in your midterm, class test, attendance and other marks, then pick a target grade. You
          can come back and update them as new marks arrive.
        </p>
        <ToolButton onClick={onAdd} className="mt-6">
          <Plus aria-hidden="true" />
          Add a course
        </ToolButton>
      </div>
      <div className="border-t border-border pt-7 lg:border-l lg:border-t-0 lg:pl-14 lg:pt-0">
        <p className="mb-4 text-sm text-muted-foreground">Example of what you’ll see</p>
        <FinalTarget components={EXAMPLE} targetGrade="A" />
      </div>
    </section>
  );
}

function LoadingSkeleton() {
  return (
    <div role="status" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading your courses</span>
      <div className={cn(panel, 'h-[560px] lg:h-[340px]')} />
    </div>
  );
}
