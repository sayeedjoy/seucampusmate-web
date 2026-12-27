import { Pencil, Trash2 } from 'lucide-react';
import { panel, panelTitle, ToolButton } from '@/components/tools/kit';
import { COURSE_COMPONENT_KEYS, COURSE_COMPONENT_LABELS, type Course } from '@/lib/marks';
import { cn } from '@/lib/utils';
import { FinalTarget } from './final-target';

export function CoursePanel({
  course,
  onEdit,
  onDelete,
}: {
  course: Course;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <article className={panel}>
      <div className="flex items-start gap-2">
        <h2
          className={cn(
            panelTitle,
            'min-w-0 flex-1 self-center text-pretty [overflow-wrap:anywhere]',
          )}
        >
          {course.name}
        </h2>
        <ToolButton
          tone="raised"
          square
          onClick={onEdit}
          aria-label={`Edit ${course.name}`}
          title="Edit"
        >
          <Pencil aria-hidden="true" />
        </ToolButton>
        <ToolButton
          tone="danger"
          square
          onClick={onDelete}
          aria-label={`Delete ${course.name}`}
          title="Delete"
        >
          <Trash2 aria-hidden="true" />
        </ToolButton>
      </div>

      <div className="mt-6 grid gap-x-14 gap-y-7 lg:grid-cols-2 lg:items-end">
        <FinalTarget components={course.components} targetGrade={course.targetGrade} />
        <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
          {COURSE_COMPONENT_KEYS.map((key) => {
            const { obtained, total } = course.components[key];
            return (
              <div key={key} className="border-t border-border py-3">
                <dt className="truncate text-sm text-muted-foreground">
                  {COURSE_COMPONENT_LABELS[key]}
                </dt>
                <dd className="mt-0.5 text-lg font-medium tracking-[-0.02em] tabular-nums">
                  {obtained}
                  <span className="text-base font-normal text-muted-foreground"> / {total}</span>
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </article>
  );
}
