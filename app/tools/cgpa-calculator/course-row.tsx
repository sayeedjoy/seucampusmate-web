import { X } from 'lucide-react';
import { useState } from 'react';
import { control, ToolButton } from '@/components/tools/kit';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { type Course, CREDITS, GRADES, isComplete, pointsOf } from './cgpa';

export const rowGrid =
  'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px] gap-2 sm:grid-cols-[minmax(0,1fr)_132px_132px_52px_44px]';

const item = 'h-10 rounded-lg pl-3 text-[15px]';

export function CourseRow({
  course,
  number,
  removeId,
  onChange,
  onRemove,
}: {
  course: Course;
  number: number;
  removeId: string;
  onChange: (change: Partial<Course>) => void;
  onRemove?: () => void;
}) {
  const [dismissed, setDismissed] = useState({ credit: false, grade: false });
  const noCredit = dismissed.credit && !course.credit;
  const noGrade = dismissed.grade && !course.grade;
  const errorId = `${removeId}-error`;
  const name = course.name.trim() || `course ${number}`;

  const select = (
    field: 'credit' | 'grade',
    label: string,
    invalid: boolean,
    options: React.ReactNode,
  ) => (
    <Select
      value={course[field]}
      onValueChange={(value) => onChange({ [field]: value })}
      onOpenChange={(open) => !open && setDismissed((prev) => ({ ...prev, [field]: true }))}
    >
      <SelectTrigger
        aria-label={`${label} for ${name}`}
        aria-invalid={invalid}
        aria-describedby={invalid ? errorId : undefined}
        className={cn(control, 'cursor-pointer px-3 sm:px-3.5')}
      >
        <SelectValue placeholder={label} />
      </SelectTrigger>
      <SelectContent position="popper" align="start" className="rounded-xl p-1">
        {options}
      </SelectContent>
    </Select>
  );

  return (
    <li className="border-t border-border py-4 first:border-t-0 first:pt-0 last:pb-0 sm:border-t-0 sm:py-0">
      <div className={rowGrid}>
        <Input
          value={course.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder={`Course ${number}`}
          aria-label={`Name of course ${number} (optional)`}
          autoComplete="off"
          className={cn(control, 'max-sm:col-span-2')}
        />
        {select(
          'credit',
          'Credits',
          noCredit,
          CREDITS.map(({ value, label }) => (
            <SelectItem key={value} value={value} className={item}>
              {label}
            </SelectItem>
          )),
        )}
        {select(
          'grade',
          'Grade',
          noGrade,
          GRADES.map(({ value, letter }) => (
            <SelectItem key={value} value={value} className={item}>
              <span className="w-5 text-left font-medium">{letter}</span>
              <span className="tabular-nums text-muted-foreground">{value}</span>
            </SelectItem>
          )),
        )}
        <p className="flex flex-col items-center justify-center text-sm leading-tight tabular-nums sm:items-end sm:text-[15px]">
          {isComplete(course) ? (
            <>
              <span className="font-medium">{pointsOf(course).toFixed(2)}</span>
              <span className="text-muted-foreground sm:sr-only">points</span>
            </>
          ) : (
            <span aria-hidden="true" className="text-muted-foreground max-sm:hidden">
              –
            </span>
          )}
        </p>
        <ToolButton
          id={removeId}
          tone="soft"
          square
          disabled={!onRemove}
          onClick={onRemove}
          aria-label={`Remove ${name}`}
          className="text-muted-foreground hover:text-foreground max-sm:col-start-3 max-sm:row-start-1"
        >
          <X aria-hidden="true" />
        </ToolButton>
      </div>
      {(noCredit || noGrade) && (
        <p id={errorId} className="mt-1.5 text-sm text-destructive">
          Choose {[noCredit && 'the credits', noGrade && 'a grade'].filter(Boolean).join(' and ')}{' '}
          for {name}.
        </p>
      )}
    </li>
  );
}
