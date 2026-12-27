import { heroPanel } from '@/components/tools/kit';
import type { ExamResult } from '@/lib/exam-utils';
import { cn } from '@/lib/utils';
import { daysUntil, formatExamTime, parseExamDate } from './exam-dates';

export function NextExam({ exam, className }: { exam: ExamResult; className?: string }) {
  const days = daysUntil(exam.date) ?? 0;
  const facts = [
    [
      'Date',
      parseExamDate(exam.date)?.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      }),
    ],
    ['Time', formatExamTime(exam.startTime, exam.endTime)],
    ['Faculty', exam.faculty],
  ].filter(([, value]) => value?.trim());

  return (
    <section aria-label="Next exam" className={cn(heroPanel, 'flex flex-col', className)}>
      <p className="text-[15px] text-white/80">Next exam</p>
      <p className="mt-6 flex items-baseline gap-3 desk:mt-10">
        {days > 1 ? (
          <>
            <span className="text-[88px] font-medium leading-[0.85] tracking-[-0.05em] tabular-nums desk:text-[112px]">
              {days}
            </span>
            <span className="text-xl tracking-[-0.03em] text-white/80">days left</span>
          </>
        ) : (
          <span className="text-[56px] font-medium leading-[0.95] tracking-[-0.05em] desk:text-[64px]">
            {days === 1 ? 'Tomorrow' : 'Today'}
          </span>
        )}
      </p>
      <h2 className="mt-8 text-[26px] font-medium leading-[1.15] tracking-[-0.03em] text-pretty [overflow-wrap:anywhere]">
        {exam.courseTitle}
      </h2>
      <p className="mt-1.5 text-[15px] tabular-nums text-white/80">{exam.courseCode}</p>
      <dl className="mt-6 space-y-2.5 border-t border-white/15 pt-5 text-[15px]">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6">
            <dt className="text-white/80">{label}</dt>
            <dd className="min-w-0 text-right font-medium tabular-nums [overflow-wrap:anywhere]">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
