'use client';

import { Loader2, RotateCw, Search, X } from 'lucide-react';
import { useRef } from 'react';
import { focus, press, ToolButton } from '@/components/tools/kit';
import { cn } from '@/lib/utils';

const INPUT_ID = 'course-code-input';
const NOTE_ID = 'course-code-note';

export function RoutineSearch({
  courseCode,
  courseCodes,
  loading,
  refreshing,
  error,
  onCourseCodeChange,
  onAddCode,
  onRemoveCode,
  onSubmit,
  onRefresh,
  onClearAll,
}: {
  courseCode: string;
  courseCodes: string[];
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  onCourseCodeChange: (value: string) => void;
  onAddCode: () => void;
  onRemoveCode: (code: string) => void;
  onSubmit: () => void;
  onRefresh: () => void;
  onClearAll: () => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const busy = loading || refreshing;
  const errorLine = error && (
    <p id={NOTE_ID} role="alert" className="min-w-0 flex-1 text-[15px] text-destructive">
      {error}
    </p>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (busy) return;
        if (!courseCode.trim() && courseCodes.length === 0) input.current?.focus();
        onSubmit();
      }}
    >
      <label htmlFor={INPUT_ID} className="sr-only">
        Course codes
      </label>
      <div className="relative">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          ref={input}
          id={INPUT_ID}
          type="text"
          value={courseCode}
          onChange={(e) => onCourseCodeChange(e.target.value)}
          onKeyDown={(e) => {
            // With text typed, Enter and comma add a code. With an empty field, Enter searches.
            const adds = e.key === ',' || (e.key === 'Enter' && !e.shiftKey && courseCode.trim());
            if (!adds) return;
            e.preventDefault();
            if (courseCode.trim()) onAddCode();
          }}
          readOnly={busy}
          placeholder={courseCodes.length > 0 ? 'Add another' : 'e.g. CSE181.5'}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={NOTE_ID}
          className={cn(
            'h-16 w-full rounded-full border border-input bg-transparent pl-13 pr-32 text-lg placeholder:text-muted-foreground aria-invalid:border-destructive sm:pr-40',
            focus,
          )}
        />
        <ToolButton
          type="submit"
          disabled={busy}
          className="absolute right-2.5 top-2.5 min-w-28 px-4 sm:min-w-32"
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Finding
            </>
          ) : (
            'Find exams'
          )}
        </ToolButton>
      </div>

      <div className="mt-3 flex min-h-11 flex-wrap items-center gap-2">
        {courseCodes.length === 0 ? (
          errorLine || (
            <p id={NOTE_ID} className="min-w-0 flex-1 text-[15px] text-muted-foreground">
              Include the section, like CSE181.5. Add more with a comma or Enter.
            </p>
          )
        ) : (
          <>
            <ul aria-label="Courses added" className="contents">
              {courseCodes.map((code) => (
                <li
                  key={code}
                  className="flex h-11 items-center rounded-full bg-muted pl-4 pr-1 text-[15px] font-medium tabular-nums dark:bg-card"
                >
                  {code}
                  <button
                    type="button"
                    disabled={loading}
                    aria-label={`Remove ${code}`}
                    onClick={(e) => {
                      onRemoveCode(code);
                      // Keyboard only: focusing after a tap would open the phone keyboard.
                      if (e.detail === 0) input.current?.focus({ preventScroll: true });
                    }}
                    className={cn(
                      'ml-0.5 grid size-9 cursor-pointer place-items-center rounded-full text-muted-foreground hover:text-foreground',
                      press,
                      focus,
                    )}
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <QuietButton disabled={loading} onClick={onClearAll}>
              Clear all
            </QuietButton>
          </>
        )}
        <QuietButton
          disabled={busy}
          onClick={onRefresh}
          aria-label="Refresh data"
          className="ml-auto"
        >
          <RotateCw className={cn('size-4', refreshing && 'animate-spin')} aria-hidden="true" />
          <span className="hidden sm:inline">Refresh data</span>
        </QuietButton>
      </div>
      {courseCodes.length > 0 && errorLine && <div className="mt-2">{errorLine}</div>}
    </form>
  );
}

function QuietButton({ className, ...props }: React.ComponentProps<'button'>) {
  return (
    <button
      type="button"
      className={cn(
        'inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-[15px] font-medium text-muted-foreground hover:text-foreground disabled:pointer-events-none disabled:opacity-60',
        press,
        focus,
        className,
      )}
      {...props}
    />
  );
}
