'use client';

import { Download } from 'lucide-react';
import Link from 'next/link';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { type FeatureGate, usePremium } from '@/hooks/use-premium';
import { cn } from '@/lib/utils';
import { focus, panel, press, Segmented, ToolButton } from './kit';

const VIEWS = [
  { value: 'edit', label: 'Edit' },
  { value: 'preview', label: 'Preview' },
] as const;
type View = (typeof VIEWS)[number]['value'];

/**
 * Form beside a sticky preview from `desk` up. Below that, one at a time, with a floating bar that
 * switches between them and exports. The bar stops short of the chat button and lines up with it.
 */
export function DocumentEditor({
  form,
  preview,
  exportLabel,
  onExport,
  exporting,
  gate,
  noun,
}: {
  form: ReactNode;
  preview: ReactNode;
  exportLabel: string;
  onExport: () => void;
  exporting: boolean;
  gate: FeatureGate;
  /** What one free use is called, e.g. "download". */
  noun: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const formScroll = useRef(0);
  const [view, setView] = useState<View>('edit');

  const show = (next: View) => {
    if (next === view) return;
    if (next === 'preview') formScroll.current = window.scrollY;
    flushSync(() => setView(next));
    if (next === 'edit') window.scrollTo(0, formScroll.current);
    else if (root.current && root.current.getBoundingClientRect().top < 0) {
      root.current.scrollIntoView();
    }
  };

  return (
    <div
      ref={root}
      className="scroll-mt-24 desk:grid desk:grid-cols-2 desk:items-start desk:gap-10"
    >
      {/* Collapsed, not display: none, which would replay the form's open animations on return. */}
      <div
        className={cn(
          'min-w-0',
          view === 'preview' && 'max-desk:invisible max-desk:h-0 max-desk:overflow-hidden',
        )}
      >
        {form}
      </div>

      <section
        aria-label="Preview"
        className={cn(
          panel,
          'desk:sticky desk:top-24 desk:flex desk:max-h-[calc(100dvh-7.5rem)] desk:min-h-[30rem] desk:flex-col desk:p-0',
          view === 'edit' && 'hidden desk:flex',
        )}
      >
        <div className="hidden items-center justify-between gap-4 p-6 pb-4 desk:flex">
          <UsageNote gate={gate} noun={noun} />
          <ToolButton onClick={onExport} disabled={exporting} className="ml-auto min-w-40">
            <Download aria-hidden="true" />
            {exporting ? 'Making PDF' : exportLabel}
          </ToolButton>
        </div>
        <div className="desk:min-h-0 desk:overflow-y-auto desk:px-6 desk:pb-6 desk:[scrollbar-width:thin]">
          <div className="mx-auto w-full max-w-[640px] desk:max-w-[max(360px,calc((100dvh-15.75rem)*210/297))]">
            {preview}
          </div>
        </div>
      </section>

      <div className="mt-6 desk:hidden">
        <UsageNote gate={gate} noun={noun} />
      </div>

      <div className="sticky bottom-5 z-40 mr-17 mt-6 flex max-w-md gap-1.5 rounded-full border border-border bg-background p-[5px] shadow-[0_10px_30px_-12px_rgba(11,31,27,.4)] desk:hidden">
        <Segmented
          label="View"
          options={VIEWS}
          value={view}
          onChange={show}
          className="min-w-0 flex-1"
        />
        <ToolButton
          onClick={onExport}
          disabled={exporting}
          aria-label={exportLabel}
          className="px-4 max-[379px]:w-11 max-[379px]:px-0"
        >
          <Download aria-hidden="true" />
          <span className="max-[379px]:hidden">PDF</span>
        </ToolButton>
      </div>
    </div>
  );
}

/** Waits for the stored plan and counter, which the server can't know. */
function UsageNote({ gate, noun }: { gate: FeatureGate; noun: string }) {
  const { ready } = usePremium();
  return (
    <p className="min-h-5 text-sm text-pretty text-muted-foreground">
      {ready && !gate.isPremium && (
        <>
          {gate.remaining} free {noun}
          {gate.remaining === 1 ? '' : 's'} left this month.{' '}
          <Link
            href="/pricing"
            className={cn('font-medium text-primary underline-offset-4 hover:underline', focus)}
          >
            Go Premium
          </Link>
        </>
      )}
    </p>
  );
}

/** White sheet that scales whatever fixed-width page it holds to the space it is given. */
export function Paper({ children, className }: { children: ReactNode; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ scale: number; height: number } | null>(null);

  useEffect(() => {
    if (!frame.current || !page.current) return;
    const observer = new ResizeObserver(() => {
      const width = frame.current?.clientWidth;
      if (!width || !page.current) return;
      const scale = width / page.current.offsetWidth;
      setFit({ scale, height: page.current.offsetHeight * scale });
    });
    observer.observe(frame.current);
    observer.observe(page.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={frame}
      style={{ height: fit?.height }}
      className={cn('relative overflow-hidden bg-white', !fit && 'aspect-[210/297]', className)}
    >
      <div
        ref={page}
        style={{ transform: fit ? `scale(${fit.scale})` : undefined }}
        className={cn('absolute left-0 top-0 origin-top-left', !fit && 'invisible')}
      >
        {children}
      </div>
    </div>
  );
}

export const paperShadow =
  'rounded-sm shadow-[0_1px_2px_rgba(11,31,27,.12),0_18px_36px_-18px_rgba(11,31,27,.35)]';

/** A quiet button that asks before it throws typed data away. */
export function ConfirmButton({
  children,
  title,
  text,
  confirm,
  onConfirm,
  disabled,
  className,
}: {
  children: ReactNode;
  title: string;
  text: string;
  confirm: string;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const button = cn('h-11 cursor-pointer rounded-full! px-5 text-[15px]', press);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <ToolButton
          tone="danger"
          disabled={disabled}
          className={cn('text-muted-foreground hover:text-destructive', className)}
        >
          {children}
        </ToolButton>
      </AlertDialogTrigger>
      <AlertDialogContent className="w-[calc(100%-2rem)] rounded-3xl p-6 data-[size=default]:max-w-md data-[size=default]:sm:max-w-md">
        <AlertDialogHeader className="place-items-start text-left">
          <AlertDialogTitle className="text-xl font-medium tracking-[-0.03em]">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-[15px] text-pretty">{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="m-0 border-0 bg-transparent p-0 pt-2">
          <AlertDialogCancel className={button}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" className={button} onClick={onConfirm}>
            {confirm}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
