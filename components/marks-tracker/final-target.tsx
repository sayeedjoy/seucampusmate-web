import {
  calculateCurrentTotals,
  computeRequiredFinalMarks,
  type CourseComponents,
  type Grade,
} from '@/lib/marks';
import { cn } from '@/lib/utils';

export const FINAL_MARKS = 30;

export const withArticle = (grade: Grade) => `${/^[AF]/.test(grade) ? 'an' : 'a'} ${grade}`;

export function soFar(components: CourseComponents) {
  const { obtained, total } = calculateCurrentTotals(components);
  return { obtained: Number(obtained.toFixed(2)), outOf: Math.min(70, total) };
}

export function finalTarget(components: CourseComponents, targetGrade: Grade) {
  const { required, achievable, targetTotal } = computeRequiredFinalMarks(components, targetGrade);
  const marks = soFar(components);
  return {
    required,
    achievable,
    targetTotal,
    marks,
    /** False while no marks are in, when most grades look out of reach. */
    tooHigh: !achievable && marks.obtained > 0,
  };
}

/** The marks needed on the final, and where that sits on the way to the target grade. */
export function FinalTarget({
  components,
  targetGrade,
}: {
  components: CourseComponents;
  targetGrade: Grade;
}) {
  const { required, achievable, targetTotal, marks, tooHigh } = finalTarget(
    components,
    targetGrade,
  );

  return (
    <div>
      <p>
        <span
          className={cn(
            'text-[64px] font-medium leading-none tracking-[-0.05em] tabular-nums sm:text-[76px]',
            tooHigh && 'text-destructive',
          )}
        >
          {required}
        </span>
        <span className="ml-1.5 text-2xl tracking-[-0.03em] text-muted-foreground tabular-nums">
          <span aria-hidden="true">/ </span>
          <span className="sr-only">out of </span>
          {FINAL_MARKS}
        </span>
      </p>
      <p className="mt-2 text-pretty font-medium">
        {required === 0
          ? `You already have the marks for ${withArticle(targetGrade)}`
          : `needed on the final for ${withArticle(targetGrade)}`}
      </p>
      {!achievable && (
        <p
          className={cn(
            'mt-0.5 text-sm text-pretty',
            tooHigh ? 'text-destructive' : 'text-muted-foreground',
          )}
        >
          {tooHigh
            ? `Not achievable with the marks entered so far. The final is worth ${FINAL_MARKS}.`
            : 'Add the marks you have so far to bring this down.'}
        </p>
      )}
      <Rail obtained={marks.obtained} required={required} target={targetTotal} />
      <p className="mt-2 flex justify-between gap-4 text-sm text-muted-foreground tabular-nums">
        <span>
          {marks.obtained} of {marks.outOf} before the final
        </span>
        <span>
          {targetGrade} starts at {targetTotal}
        </span>
      </p>
    </div>
  );
}

/** A 100-mark scale: marks earned, what the final has to add, and a tick at the target grade. */
function Rail({
  obtained,
  required,
  target,
}: {
  obtained: number;
  required: number;
  target: number;
}) {
  const earned = Math.min(100, obtained);
  const reachable = Math.min(FINAL_MARKS, required);
  return (
    <div aria-hidden="true" className="relative mt-5 h-2 rounded-full bg-foreground/10">
      <div className="absolute inset-0 overflow-hidden rounded-full">
        <div
          className={cn(
            'absolute inset-y-0 left-0',
            required > FINAL_MARKS ? 'bg-destructive/35' : 'bg-primary/35',
          )}
          style={{ width: `${earned + reachable}%` }}
        />
        <div className="absolute inset-y-0 left-0 bg-primary" style={{ width: `${earned}%` }} />
      </div>
      {target > 0 && (
        <div
          className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-foreground"
          style={{ left: `${target}%` }}
        />
      )}
    </div>
  );
}
