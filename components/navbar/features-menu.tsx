'use client';

import { ArrowDown01Icon, ArrowRight02Icon, SourceCodeIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { NavigationMenu } from 'radix-ui';
import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { AppIcon } from '@/components/site/fx/glyph';
import { tools, type Tool } from '@/components/site/tools';
import { Roll } from '@/components/site/ui';
import { cn } from '@/lib/utils';

const QUICK: Tool[] = [tools.bus, tools.examRoutine, tools.cgpa, tools.coverPage];
const focus = 'outline-offset-2 focus-visible:outline-2 focus-visible:outline-mint';
/** Codeforces rank colours, newbie to grandmaster. */
const RANKS = ['#a1a1aa', '#4ade80', '#22d3ee', '#60a5fa', '#a78bfa', '#fb923c', '#f87171'];
const out = 'duration-300 ease-[cubic-bezier(.23,1,.32,1)] motion-reduce:transition-none';

/** The two community pages the menu leads with. Also shown in the mobile menu. */
export function FeatureTiles({ onPick, inMenu }: { onPick?: () => void; inMenu?: boolean }) {
  const tile = (tool: Tool, tone: string, sub: string, picture: ReactNode) => {
    const link = (
      <Link
        href={tool.href}
        onClick={onPick}
        className={cn(
          'group/tile relative flex h-[172px] flex-col overflow-hidden rounded-[20px] p-4 transition-transform active:scale-[.98] desk:h-[264px]',
          out,
          focus,
          tone,
        )}
      >
        <span className="text-[16px] font-semibold tracking-[-0.02em]">{tool.name}</span>
        <span className={cn('mt-0.5 text-[14px] leading-[1.35]', sub)}>{tool.sub}</span>
        {picture}
      </Link>
    );
    return inMenu ? <NavigationMenu.Link asChild>{link}</NavigationMenu.Link> : link;
  };

  return (
    <>
      {tile(
        tools.cp,
        'bg-ink text-white dark:bg-[#0c1512]',
        'text-white/65',
        <span
          aria-hidden
          className="absolute inset-x-4 bottom-0 flex h-[42%] items-end gap-1.5 desk:h-[56%]"
        >
          {RANKS.map((color, i) => (
            <span
              key={color}
              className={cn(
                'flex-1 origin-bottom scale-y-[.86] rounded-t-md transition-transform group-hover/tile:scale-y-100',
                out,
              )}
              style={{
                height: `${22 + i * 13}%`,
                background: color,
                transitionDelay: `${i * 20}ms`,
              }}
            />
          ))}
        </span>,
      )}
      {tile(
        tools.hackathons,
        'bg-[#ffd67a] text-ink',
        'text-[#6b4a00]',
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-[52%] desk:h-[62%]">
          <span
            className={cn(
              'absolute left-1/2 top-4 h-40 w-[72%] -translate-x-1/2 rotate-[9deg] rounded-2xl bg-[#eba314] transition-transform group-hover/tile:rotate-[14deg]',
              out,
            )}
          />
          <span
            className={cn(
              'absolute left-1/2 top-4 flex h-40 w-[72%] -translate-x-1/2 -rotate-[5deg] flex-col gap-2 rounded-2xl bg-white p-3 shadow-[0_12px_24px_-14px_rgba(96,62,0,.6)] transition-transform group-hover/tile:-rotate-[8deg]',
              out,
            )}
          >
            <span className="grid size-9 place-items-center rounded-[10px] bg-ink text-[#ffd67a]">
              <HugeiconsIcon icon={SourceCodeIcon} size={20} strokeWidth={2} />
            </span>
            <span className="mt-1 h-2 w-4/5 rounded-full bg-ink/15" />
            <span className="h-2 w-1/2 rounded-full bg-ink/10" />
          </span>
        </span>,
      )}
    </>
  );
}

export function FeaturesMenu({
  label,
  active,
  open,
}: {
  label: string;
  active: boolean;
  open: boolean;
}) {
  const openedAt = useRef(0);
  useEffect(() => {
    if (open) openedAt.current = performance.now();
  }, [open]);
  return (
    <NavigationMenu.Item value="features">
      <NavigationMenu.Trigger
        onClick={(e) => {
          // hovering has just opened it, so the click that follows should not shut it (detail 0 is a key)
          if (open && e.detail > 0 && performance.now() - openedAt.current < 1000)
            e.preventDefault();
        }}
        className={cn(
          'group flex h-9 cursor-pointer items-center gap-1 rounded-full pl-3 pr-2.5 text-[15px] font-medium tracking-[-0.01em] transition-colors data-[state=open]:bg-ink/6 dark:data-[state=open]:bg-white/10',
          focus,
          active && 'bg-ink/6 dark:bg-white/10',
        )}
      >
        <Roll>{label}</Roll>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          strokeWidth={2}
          className="size-4 transition-transform duration-200 ease-[cubic-bezier(.23,1,.32,1)] group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          aria-hidden
        />
      </NavigationMenu.Trigger>
      {/* the padding keeps the pointer on the menu while it crosses the gap under the bar */}
      <NavigationMenu.Content className="absolute left-1/2 top-full w-[840px] -translate-x-1/2 origin-top pt-[19px] duration-200 ease-[cubic-bezier(.23,1,.32,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-[.98] data-[state=open]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-[.98] data-[state=closed]:duration-150 motion-reduce:animate-none!">
        <div className="grid grid-cols-[1fr_1fr_1.25fr] gap-2.5 rounded-[30px] border border-hair bg-white p-2.5 text-ink shadow-[0_30px_60px_-28px_rgba(11,31,27,.45)] dark:border-white/10 dark:bg-[#161C1A] dark:text-white">
          <FeatureTiles inMenu />
          <div className="flex flex-col">
            {QUICK.map((t) => (
              <NavigationMenu.Link key={t.href} asChild>
                <Link
                  href={t.href}
                  className={cn(
                    'flex flex-1 items-center gap-3 rounded-2xl px-2.5 transition-colors hover:bg-ink/5 dark:hover:bg-white/8',
                    focus,
                  )}
                >
                  <AppIcon name={t.icon} size={38} className="rounded-[11px]" />
                  <span className="text-[15px] font-medium leading-[1.3] tracking-[-0.01em]">
                    {t.name}
                    <span className="block text-[13px] font-normal text-body dark:text-white/60">
                      {t.sub}
                    </span>
                  </span>
                </Link>
              </NavigationMenu.Link>
            ))}
            <NavigationMenu.Link asChild>
              <Link
                href="/#features"
                className={cn(
                  'group/all mt-1.5 flex h-11 items-center justify-between rounded-2xl bg-tint px-4 text-[14px] font-semibold text-pine transition-colors hover:bg-[#cfe8e0] dark:bg-white/10 dark:text-mint-soft dark:hover:bg-white/15',
                  focus,
                )}
              >
                See every feature
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  className={cn('size-4 transition-transform group-hover/all:translate-x-0.5', out)}
                  aria-hidden
                />
              </Link>
            </NavigationMenu.Link>
          </div>
        </div>
      </NavigationMenu.Content>
    </NavigationMenu.Item>
  );
}
