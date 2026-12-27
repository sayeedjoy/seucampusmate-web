import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/json-ld';
import { CtaBand } from '@/components/site/cta-band';
import { AppIcon } from '@/components/site/fx/glyph';
import { PageHero } from '@/components/site/page-hero';
import { Reveal } from '@/components/site/reveal';
import { toolGroups } from '@/components/site/tools';
import { card, PlayMark, wrap } from '@/components/site/ui';
import { createPageMetadata } from '@/lib/metadata';
import { getBreadcrumbStructuredData, getItemListStructuredData } from '@/lib/structured-data';
import { cn } from '@/lib/utils';
import { siteConfig } from '@/site.config';

export const metadata = createPageMetadata('tools');

function ToolRow({
  href,
  media,
  name,
  sub,
  inApp = false,
}: {
  href: string;
  media: ReactNode;
  name: string;
  sub: string;
  inApp?: boolean;
}) {
  return (
    <li>
      <Link
        href={href}
        {...(inApp && { target: '_blank', rel: 'noopener noreferrer' })}
        className={cn(
          'group flex items-center gap-3 rounded-[22px] border p-3 pr-4 text-ink outline-offset-3 transition-[scale,background-color,border-color] duration-160 ease-[cubic-bezier(.23,1,.32,1)] hover:border-mint hover:bg-[#F0FAF7] focus-visible:outline-2 focus-visible:outline-mint motion-safe:active:scale-[0.98] tab:gap-4 tab:pr-5',
          inApp ? 'border-dashed border-[#BFCCC7]' : 'border-hair bg-white',
        )}
      >
        {media}
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-semibold leading-[1.3] tracking-[-0.02em]">
            {name}
          </span>
          <span className="mt-0.5 block text-[14px] leading-[1.4] text-body">{sub}</span>
        </span>
        <HugeiconsIcon
          icon={ArrowUpRight01Icon}
          className="size-5 shrink-0 text-body transition-[translate,color] duration-160 ease-[cubic-bezier(.23,1,.32,1)] group-hover:text-pine motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
          aria-hidden
        />
      </Link>
    </li>
  );
}

export default function ToolsPage() {
  return (
    <>
      <JsonLd
        nodes={[
          getItemListStructuredData(
            'Web tools for Southeast University students',
            toolGroups.flatMap((group) => group.tools),
          ),
          getBreadcrumbStructuredData('tools'),
        ]}
      />
      <PageHero
        title="Web tools for SEU students."
        text="Pick one and use it in your browser. There is nothing to install, and most work without an account."
      />
      <section className={`${wrap} grid gap-4 desk:grid-cols-2`}>
        {toolGroups.map(({ title, tools }, i) => (
          <Reveal key={title} delay={i * 0.05}>
            <div className={`${card} h-full p-4 tab:p-6`}>
              <h2 className="px-1 pb-4 pt-1 text-[22px] font-medium tracking-[-0.03em] text-ink">
                {title}
              </h2>
              <ul className="flex flex-col gap-2">
                {tools.map((tool) => (
                  <ToolRow
                    key={tool.href}
                    href={tool.href}
                    name={tool.name}
                    sub={tool.sub}
                    media={
                      <AppIcon
                        name={tool.icon}
                        size={52}
                        className="size-13 shrink-0 rounded-[16px]"
                      />
                    }
                  />
                ))}
                {i === toolGroups.length - 1 && (
                  <ToolRow
                    inApp
                    href={siteConfig.playStoreUrl}
                    name="Question bank"
                    sub="In the Android app"
                    media={
                      <span className="grid size-13 shrink-0 place-items-center rounded-[16px] border border-hair bg-white">
                        <PlayMark className="h-6 w-auto" />
                      </span>
                    }
                  />
                )}
              </ul>
            </div>
          </Reveal>
        ))}
      </section>
      <CtaBand
        title="There is more in the app."
        text="Your class routine, notices and the question bank are on Android."
      />
    </>
  );
}
