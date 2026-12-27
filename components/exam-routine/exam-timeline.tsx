import type { ExamResult } from '@/lib/exam-utils';
import { cn } from '@/lib/utils';
import { daysUntil, formatExamDate, formatExamTime, minutesOf, parseExamDate } from './exam-dates';

export interface ExamDay {
  label: string;
  date: Date | null;
  days: number | null;
  exams: ExamResult[];
}

/** Takes exams already sorted by date and groups them, earliest start first within a day. */
export function groupByDay(exams: ExamResult[]): ExamDay[] {
  const days = new Map<string, ExamDay>();
  for (const exam of exams) {
    const label = formatExamDate(exam.date);
    const day = days.get(label);
    if (day) day.exams.push(exam);
    else {
      days.set(label, {
        label,
        date: parseExamDate(exam.date),
        days: daysUntil(exam.date),
        exams: [exam],
      });
    }
  }
  for (const { exams: list } of days.values()) {
    list.sort((a, b) => (minutesOf(a.startTime) ?? 0) - (minutesOf(b.startTime) ?? 0));
  }
  return [...days.values()];
}

/** The first exam that has not finished yet. */
export function findNextExam(days: ExamDay[]): ExamResult | undefined {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  for (const { days: left, exams } of days) {
    if (left === null || left < 0) continue;
    const exam = left > 0 ? exams[0] : exams.find((e) => (minutesOf(e.endTime) ?? 1440) > minutes);
    if (exam) return exam;
  }
}

function countdown(days: number | null) {
  if (days === null) return '';
  if (days < 0) return 'Done';
  if (days === 0) return 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

export function ExamTimeline({ days }: { days: ExamDay[] }) {
  return (
    <ol className="border-t border-border">
      {days.map(({ label, date, days: left, exams }) => {
        const past = left !== null && left < 0;
        return (
          <li
            key={label}
            className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-4 border-b border-border py-5 sm:grid-cols-[7.5rem_minmax(0,1fr)] sm:gap-x-6"
          >
            <div className={cn('text-sm text-muted-foreground', !past && 'text-foreground')}>
              {date ? (
                <>
                  <time dateTime={`${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`}>
                    <span className="sr-only">{label}</span>
                    <span
                      aria-hidden="true"
                      className="block text-[22px] font-medium leading-7 tracking-[-0.03em] tabular-nums"
                    >
                      {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                    <span aria-hidden="true" className="block text-muted-foreground">
                      {date.toLocaleDateString('en-US', { weekday: 'long' })}
                    </span>
                  </time>
                  <span
                    className={cn(
                      'mt-0.5 block tabular-nums text-muted-foreground',
                      !past && left !== null && left <= 1 && 'font-medium text-primary',
                    )}
                  >
                    {countdown(left)}
                  </span>
                </>
              ) : (
                <span className="block pt-0.5 text-muted-foreground">
                  {label === 'Date TBD' ? 'Date not set' : label}
                </span>
              )}
            </div>
            <ul className="min-w-0 space-y-5">
              {exams.map((exam, i) => (
                <li
                  key={`${exam.courseCode}-${i}`}
                  className="flex flex-col gap-x-6 gap-y-1.5 sm:flex-row sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3
                      className={cn(
                        'text-[17px] font-medium leading-7 tracking-[-0.015em] text-pretty [overflow-wrap:anywhere]',
                        past && 'text-muted-foreground',
                      )}
                    >
                      {exam.courseTitle}
                    </h3>
                    <p className="text-[15px] text-muted-foreground [overflow-wrap:anywhere]">
                      {[exam.courseCode, exam.faculty].filter((s) => s?.trim()).join(', ')}
                    </p>
                  </div>
                  <p
                    className={cn(
                      'shrink-0 text-[15px] leading-7 tabular-nums',
                      past && 'text-muted-foreground',
                    )}
                  >
                    {formatExamTime(exam.startTime, exam.endTime)}
                  </p>
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ol>
  );
}
