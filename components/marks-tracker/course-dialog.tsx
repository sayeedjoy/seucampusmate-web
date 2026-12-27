import { useId, useRef, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { control, Field, panelTitle, ToolButton } from '@/components/tools/kit';
import {
  COURSE_COMPONENT_KEYS,
  COURSE_COMPONENT_LABELS,
  calculateCurrentTotals,
  type Course,
  type CourseComponentKey,
  type CourseComponents,
  type Grade,
  GRADE_OPTIONS,
  validateNonFinalCap,
} from '@/lib/marks';
import { cn } from '@/lib/utils';
import { FINAL_MARKS, finalTarget, soFar, withArticle } from './final-target';

export type CourseDraft = Pick<Course, 'name' | 'components' | 'targetGrade'> & { id?: string };

export function CourseDialog({
  open,
  onOpenChange,
  initial,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: CourseDraft;
  onSave: (draft: CourseDraft) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[10000] block max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain rounded-3xl p-0 text-base sm:max-w-xl dark:bg-card [&>[data-slot=dialog-close]]:size-11 [&>[data-slot=dialog-close]]:rounded-full">
        <CourseForm initial={initial} onSave={onSave} />
      </DialogContent>
    </Dialog>
  );
}

function CourseForm({
  initial,
  onSave,
}: {
  initial: CourseDraft;
  onSave: (draft: CourseDraft) => void;
}) {
  const id = useId();
  const nameInput = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(initial);
  const [showNameError, setShowNameError] = useState(false);
  const { components, targetGrade } = draft;
  const nameMissing = showNameError && !draft.name.trim();

  const setMark = (key: CourseComponentKey, part: 'total' | 'obtained', value: number) =>
    setDraft((d) => ({
      ...d,
      components: { ...d.components, [key]: { ...d.components[key], [part]: value } },
    }));

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.name.trim()) return onSave(draft);
        setShowNameError(true);
        nameInput.current?.focus();
      }}
    >
      <div className="p-5 sm:p-6">
        <DialogTitle className={cn(panelTitle, 'pr-10 leading-tight')}>
          {draft.id ? 'Edit course' : 'Add a course'}
        </DialogTitle>
        <DialogDescription className="mt-1 text-[15px]">
          Leave a mark at 0 if you don’t have it yet.
        </DialogDescription>

        <div className="mt-6 grid gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
          <Field
            label="Course name"
            htmlFor={`${id}-name`}
            error={nameMissing && 'Enter a course name.'}
          >
            <Input
              ref={nameInput}
              id={`${id}-name`}
              value={draft.name}
              onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
              placeholder="CSE 3101, Data Structures"
              autoComplete="off"
              aria-invalid={nameMissing}
              aria-describedby={nameMissing ? `${id}-name-note` : undefined}
              className={control}
            />
          </Field>
          <Field label="Target grade" htmlFor={`${id}-grade`}>
            <Select
              value={targetGrade}
              onValueChange={(v) => setDraft((d) => ({ ...d, targetGrade: v as Grade }))}
            >
              <SelectTrigger id={`${id}-grade`} className={control}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent position="popper" className="z-[10001] rounded-xl">
                {GRADE_OPTIONS.map((grade) => (
                  <SelectItem key={grade} value={grade} className="min-h-9 text-[15px]">
                    {grade}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <MarksTable components={components} onChange={setMark} />
      </div>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border bg-background px-5 py-4 sm:px-6 dark:bg-card">
        <LiveResult components={components} targetGrade={targetGrade} />
        <ToolButton type="submit" className="max-sm:w-full">
          {draft.id ? 'Save changes' : 'Add course'}
        </ToolButton>
      </div>
    </form>
  );
}

const row = 'grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-3';

function MarksTable({
  components,
  onChange,
}: {
  components: CourseComponents;
  onChange: (key: CourseComponentKey, part: 'total' | 'obtained', value: number) => void;
}) {
  const { total } = calculateCurrentTotals(components);
  const marks = soFar(components);
  const percent = total > 0 ? Math.round((marks.obtained / total) * 100) : 0;
  const cap = validateNonFinalCap(components);

  return (
    <div className="mt-7">
      <div aria-hidden="true" className={cn(row, 'pb-2 text-sm text-muted-foreground')}>
        <span>Marks before the final</span>
        <span className="px-3.5">Yours</span>
        <span className="px-3.5">Out of</span>
      </div>
      {COURSE_COMPONENT_KEYS.map((key) => {
        const label = COURSE_COMPONENT_LABELS[key];
        return (
          <div
            key={key}
            role="group"
            aria-label={label}
            className={cn(row, 'border-t border-border py-2')}
          >
            <span className="font-medium">{label}</span>
            <NumberInput
              label={`${label}, your marks`}
              value={components[key].obtained}
              onChange={(v) => onChange(key, 'obtained', v)}
            />
            <NumberInput
              label={`${label}, out of`}
              value={components[key].total}
              onChange={(v) => onChange(key, 'total', v)}
            />
          </div>
        );
      })}
      <div className={cn(row, 'border-t border-border pt-3 font-medium tabular-nums')}>
        <span>
          Total <span className="font-normal text-muted-foreground">({percent}%)</span>
        </span>
        <span className="px-3.5">{marks.obtained}</span>
        <span className="px-3.5">{total}</span>
      </div>
      <p className="mt-3 min-h-10 text-sm text-pretty text-muted-foreground">
        {!cap.valid
          ? `These add up to ${cap.totalNonFinal}. They are usually 70 or less, so check the “out of” column.`
          : total < 60 &&
            'Most courses give 60 to 70 marks before the final, and 30 to 40 on the final.'}
      </p>
    </div>
  );
}

function NumberInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  // What is being typed, so "7." and an emptied field survive until blur.
  const [text, setText] = useState<string | null>(null);

  return (
    <Input
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={label}
      value={text ?? value.toString()}
      onFocus={(e) => e.target.select()}
      onChange={(e) => {
        const next = e.target.value;
        setText(next);
        if (next === '' || next === '.') return onChange(0);
        const parsed = parseFloat(next);
        if (!isNaN(parsed) && parsed >= 0) onChange(parsed);
      }}
      onBlur={() => setText(null)}
      className={cn(control, 'tabular-nums')}
    />
  );
}

function LiveResult({
  components,
  targetGrade,
}: {
  components: CourseComponents;
  targetGrade: Grade;
}) {
  const { required, achievable, tooHigh } = finalTarget(components, targetGrade);
  return (
    <p role="status" className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          'shrink-0 text-[32px] font-medium leading-none tracking-[-0.04em] tabular-nums',
          tooHigh && 'text-destructive',
        )}
      >
        {required}
        <span className="text-base font-normal tracking-normal text-muted-foreground">
          {' '}
          / {FINAL_MARKS}
        </span>
      </span>
      <span className="text-sm leading-snug">
        on the final for {withArticle(targetGrade)}
        <span className={cn('block', tooHigh ? 'text-destructive' : 'text-muted-foreground')}>
          {tooHigh
            ? 'Not achievable yet'
            : !achievable
              ? 'Add your marks above'
              : required === 0
                ? 'You have it already'
                : 'Achievable'}
        </span>
      </span>
    </p>
  );
}
