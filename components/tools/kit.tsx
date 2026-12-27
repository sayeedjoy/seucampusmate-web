import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { wrap } from '@/components/site/ui';
import { cn } from '@/lib/utils';

/** Shared look of the tool pages, taken from the CP leaderboard. Follows the light and dark theme. */

export const focus = 'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring';
export const press =
  'transition-[scale,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:active:scale-100';
export const rise =
  'animate-in fade-in slide-in-from-bottom-2 fill-mode-backwards duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:slide-in-from-bottom-0';

export const panel = 'rounded-3xl bg-muted p-4 sm:p-6 dark:bg-card';
/** Carries `dark`, so tokens inside it resolve to their dark values in both themes. One per page at most. */
export const heroPanel =
  'dark rounded-3xl bg-linear-to-br from-[#12705F] to-[#0A3D34] p-5 text-foreground sm:p-6';
export const panelTitle = 'text-xl font-medium tracking-[-0.03em]';

/** For Input, Textarea and SelectTrigger. The extra height selectors beat the shadcn size variants. */
export const control =
  'h-11 w-full rounded-xl border-input bg-background px-3.5 text-base shadow-none data-[size=default]:h-11 data-[size=sm]:h-11 sm:text-[15px] md:text-[15px] dark:bg-background';

export function ToolPage({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div className={cn(wrap, 'pb-24 pt-12 desk:pt-20')}>
      <header className="mb-10 desk:mb-12">
        <h1 className="text-[44px] font-medium leading-[1.02] tracking-[-0.05em] text-balance tab:text-[60px] desk:text-[72px]">
          {title}
        </h1>
        <p className="mt-4 max-w-[520px] text-[17px] leading-[1.55] text-pretty text-muted-foreground">
          {text}
        </p>
      </header>
      {children}
    </div>
  );
}

const TONES = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  soft: 'bg-muted text-foreground hover:bg-accent dark:bg-card dark:hover:bg-accent',
  /** For buttons that sit on a `panel`, where `soft` would vanish. */
  raised: 'bg-background text-foreground hover:bg-accent dark:hover:bg-accent',
  danger: 'bg-transparent text-destructive hover:bg-destructive/10',
};

export function ToolButton({
  tone = 'primary',
  square,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, 'variant' | 'size'> & {
  tone?: keyof typeof TONES;
  square?: boolean;
}) {
  return (
    <Button
      type={props.asChild ? undefined : 'button'}
      className={cn(
        'h-11 cursor-pointer gap-2 rounded-full border-0 text-[15px]',
        square ? 'w-11 px-0' : 'px-5',
        TONES[tone],
        press,
        focus,
        className,
      )}
      {...props}
    />
  );
}

/** Label above a control, with a hint that an error replaces so the row keeps its height. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  className,
  children,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('min-w-0', className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p
          id={htmlFor && `${htmlFor}-note`}
          className={cn('mt-1.5 text-sm', error ? 'text-destructive' : 'text-muted-foreground')}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: ReadonlyArray<{ value: T; label: string; count?: number }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  const n = options.length;
  const at = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const grid = { gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` };
  const text = (o: (typeof options)[number]) => (
    <span className="block truncate px-3">
      {o.label}
      {o.count !== undefined && <span className="font-normal tabular-nums"> {o.count}</span>}
    </span>
  );
  return (
    <div
      role="group"
      aria-label={label}
      style={grid}
      className={cn('relative grid h-11 rounded-full bg-muted dark:bg-card', className)}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-w-0 cursor-pointer rounded-full text-[15px] font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground',
            focus,
          )}
        >
          {text(o)}
        </button>
      ))}
      {/* The same labels in selected colours, clipped to the chosen part, so text and pill change together. */}
      <div
        aria-hidden="true"
        style={{
          ...grid,
          clipPath: `inset(4px calc(${((n - 1 - at) * 100) / n}% + 4px) 4px calc(${(at * 100) / n}% + 4px) round 999px)`,
        }}
        className="pointer-events-none absolute inset-0 grid items-center bg-primary text-center text-[15px] font-medium text-primary-foreground transition-[clip-path] duration-200 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
      >
        {options.map((o) => (
          <span key={o.value} className="min-w-0">
            {text(o)}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Empty, error and no-results states. `action` is usually a ToolButton. */
export function Message({
  title,
  text,
  action,
  className,
}: {
  title: string;
  text: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-3xl bg-muted px-6 py-14 text-center dark:bg-card',
        className,
      )}
    >
      <h2 className={cn(panelTitle, 'max-w-full [overflow-wrap:anywhere]')}>{title}</h2>
      <p className="mt-1.5 max-w-sm text-pretty text-muted-foreground">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
