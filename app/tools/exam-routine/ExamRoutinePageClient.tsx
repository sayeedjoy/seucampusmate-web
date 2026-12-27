'use client';

import { X } from 'lucide-react';
import { startTransition, useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { sortExams } from '@/components/exam-routine/exam-dates';
import { ExamTimeline, findNextExam, groupByDay } from '@/components/exam-routine/exam-timeline';
import { exportPdf, exportPng } from '@/components/exam-routine/export-schedule';
import { NextExam } from '@/components/exam-routine/next-exam';
import { type ExportFormat, RoutineDownload } from '@/components/exam-routine/routine-download';
import { RoutineSearch } from '@/components/exam-routine/routine-search';
import {
  focus,
  Message,
  panelTitle,
  press,
  rise,
  ToolButton,
  ToolPage,
} from '@/components/tools/kit';
import { useFeatureGate } from '@/hooks/use-premium';
import type { ExamApiResponse } from '@/lib/exam-utils';
import { cn } from '@/lib/utils';

type Results = Record<string, ExamApiResponse>;

/** Letters, 3 or 4 digits, a dot, then the section number. */
const CODE = /^[A-Z]{2,4}\d{3,4}\.\d+$/i;
const badFormat = (codes: string) =>
  `“${codes}” isn’t a full course code. Add the section, like CSE181.5.`;

export default function ExamRoutinePageClient() {
  const [courseCode, setCourseCode] = useState('');
  const [courseCodes, setCourseCodes] = useState<string[]>([]);
  const [results, setResults] = useState<Results>({});
  const [missing, setMissing] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [showNotice, setShowNotice] = useState(true);
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const pdfGate = useFeatureGate('examRoutinePdf');

  const total = useMemo(
    () => Object.values(results).reduce((sum, result) => sum + result.count, 0),
    [results],
  );
  const exams = useMemo(
    () => sortExams(Object.values(results).flatMap((result) => result.results)),
    [results],
  );
  const days = useMemo(() => groupByDay(exams), [exams]);
  const next = findNextExam(days);

  const addCourseCode = useCallback(
    (raw: string) => {
      const code = raw.trim().toUpperCase();
      if (!code) return;
      if (!CODE.test(code)) return setFieldError(badFormat(code));
      if (courseCodes.includes(code)) return setFieldError(`${code} is already added.`);
      setFieldError(null);
      setCourseCodes((prev) => [...prev, code]);
      setCourseCode('');
    },
    [courseCodes],
  );

  const handleInputChange = (raw: string) => {
    const value = raw.toUpperCase();
    setFieldError(null);
    if (!value.includes(',')) return setCourseCode(value);
    const codes = value.split(',');
    const last = codes.pop() ?? '';
    codes.forEach(addCourseCode);
    setCourseCode(last.trim());
  };

  const removeCourseCode = (code: string) => {
    setCourseCodes((prev) => prev.filter((c) => c !== code));
    setFieldError(null);
  };

  const clearAll = () => {
    setCourseCodes([]);
    setCourseCode('');
    setResults({});
    setMissing([]);
    setError(null);
    setFieldError(null);
  };

  const refresh = async () => {
    try {
      setRefreshing(true);
      setError(null);
      const response = await fetch('/api/exams/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}) as { error?: string });
        throw new Error(
          response.status === 429 && payload.error
            ? payload.error
            : 'Couldn’t refresh the routine.',
        );
      }
      await response.json();

      for (const code of Object.keys(results)) {
        try {
          const examResponse = await fetch(
            `/api/exams?code=${encodeURIComponent(code)}&timestamp=${Date.now()}`,
          );
          if (examResponse.ok) {
            const data: ExamApiResponse = await examResponse.json();
            startTransition(() => setResults((prev) => ({ ...prev, [code]: data })));
          }
        } catch (err) {
          console.error(`Failed to refresh data for ${code}:`, err);
        }
      }
      toast.success('The routine is up to date');
    } catch (err) {
      console.error('Refresh error:', err);
      toast.error(err instanceof Error ? err.message : 'Couldn’t refresh the routine.');
    } finally {
      setRefreshing(false);
    }
  };

  const search = async () => {
    if (loading) return;
    setFieldError(null);
    setError(null);

    const codes = [...courseCodes];
    const typed = courseCode.trim().toUpperCase();
    if (typed) {
      if (!CODE.test(typed)) return setFieldError(badFormat(typed));
      if (!codes.includes(typed)) {
        codes.push(typed);
        setCourseCodes(codes);
      }
      setCourseCode('');
    }
    if (codes.length === 0) return setFieldError('Enter a course code first, like CSE181.5.');

    setLoading(true);
    try {
      const single = codes.length === 1;
      const response = await fetch(
        single
          ? `/api/exams?code=${encodeURIComponent(codes[0])}`
          : `/api/exams?codes=${encodeURIComponent(codes.join(','))}`,
      );
      if (response.status === 429) {
        const payload = await response.json().catch(() => ({}) as { error?: string });
        setFieldError(payload.error ?? 'Too many searches. Wait a moment and try again.');
        return;
      }
      if (!response.ok && !(single && response.status === 404)) {
        throw new Error('Something went wrong on our side. Try again in a moment.');
      }

      const data = response.ok ? await response.json() : null;
      const found: Results = {};
      for (const code of codes) {
        const result: ExamApiResponse | undefined = single ? data : data[code];
        if (result?.count) found[code] = result;
      }
      setResults(found);
      setMissing(codes.filter((code) => !found[code]));
    } catch (err) {
      setError(
        err instanceof TypeError ? 'Check your connection and try again.' : (err as Error).message,
      );
    } finally {
      setLoading(false);
    }
  };

  const download = async (format: ExportFormat) => {
    // PDF export is a Premium feature; PNG stays free.
    if (total === 0 || (format === 'pdf' && !pdfGate.requireAccess())) return;
    const name = format.toUpperCase();
    setExporting(format);
    try {
      await (format === 'pdf' ? exportPdf : exportPng)({ exams, total, codes: courseCodes });
      toast.success(`${name} downloaded`);
    } catch (err) {
      console.error(`Error generating ${name}:`, err);
      toast.error(`Couldn’t make the ${name}. Try again.`);
    } finally {
      setExporting(null);
    }
  };

  const found = `${total} ${total === 1 ? 'exam' : 'exams'}`;
  const showResults = !loading && !error && total > 0;

  return (
    <ToolPage
      title="Exam routine finder"
      text="Enter your CSE course codes to see when each exam is, soonest first."
    >
      <div className={rise}>
        <RoutineSearch
          courseCode={courseCode}
          courseCodes={courseCodes}
          loading={loading}
          refreshing={refreshing}
          error={fieldError}
          onCourseCodeChange={handleInputChange}
          onAddCode={() => addCourseCode(courseCode)}
          onRemoveCode={removeCourseCode}
          onSubmit={search}
          onRefresh={refresh}
          onClearAll={clearAll}
        />

        <p role="status" className="sr-only">
          {loading
            ? 'Finding your exams'
            : showResults && `${found} found${next ? `. Next is ${next.courseTitle}` : ''}`}
        </p>

        <div className="mt-8 desk:mt-10">
          {loading ? (
            <LoadingSkeleton />
          ) : error ? (
            <Message
              title="Couldn’t load your exams"
              text={error}
              action={<ToolButton onClick={search}>Try again</ToolButton>}
            />
          ) : total === 0 ? (
            missing.length > 0 ? (
              <Message
                title={`No exams found for ${missing.join(', ')}`}
                text="Check the course code and section. The section may also have no exam in the routine yet."
              />
            ) : (
              <Message
                title="Your exams will show here"
                text="You’ll see the next exam first, then the date, time and faculty for every course you add."
              />
            )
          ) : (
            <div
              className={cn(
                'grid gap-y-8',
                next &&
                  'desk:grid-cols-[400px_minmax(0,1fr)] desk:grid-rows-[auto_1fr] desk:gap-x-12 desk:gap-y-4',
              )}
            >
              {next && <NextExam exam={next} />}
              <section
                className={cn(
                  'min-w-0',
                  next && 'desk:col-start-2 desk:row-span-2 desk:row-start-1',
                )}
              >
                <h2 className={panelTitle}>{next ? found : `${found}, all finished`}</h2>
                {missing.length > 0 && (
                  <p className="mt-1.5 text-[15px] text-destructive">
                    Not in the routine: {missing.join(', ')}. Check the section number.
                  </p>
                )}
                {showNotice && (
                  <div className="mt-1 flex items-start justify-between gap-2 text-[15px] text-muted-foreground">
                    <p className="pt-0.5 text-pretty">
                      The CSE routine can change without notice. Check the official Google Sheet or
                      the CSE Department Office before your exam.
                    </p>
                    <button
                      type="button"
                      aria-label="Hide this note"
                      onClick={() => setShowNotice(false)}
                      className={cn(
                        '-mr-3 -mt-2 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:text-foreground',
                        press,
                        focus,
                      )}
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                )}
                <div className="mt-5">
                  <ExamTimeline days={days} />
                </div>
              </section>
              <RoutineDownload
                exporting={exporting}
                onExport={download}
                pdfIsPremium={!pdfGate.isPremium}
              />
            </div>
          )}
        </div>
      </div>
    </ToolPage>
  );
}

function LoadingSkeleton() {
  const block = 'rounded-full bg-muted dark:bg-card';
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse gap-y-8 desk:grid-cols-[400px_minmax(0,1fr)] desk:gap-x-12"
    >
      <div className="h-[430px] rounded-3xl bg-muted dark:bg-card" />
      <div>
        <div className={cn(block, 'h-7 w-28')} />
        <div className={cn(block, 'mt-3 h-5 w-full max-w-md')} />
        <div className="mt-8 border-t border-border">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex h-27 gap-6 border-b border-border py-5">
              <div className={cn(block, 'h-7 w-18 sm:w-28')} />
              <div className={cn(block, 'h-7 w-52')} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
