import { ToolJsonLd } from '@/components/json-ld';
import { Leaderboard } from '@/components/cp/leaderboard';
import { wrap } from '@/components/site/ui';
import { createPageMetadata } from '@/lib/metadata';
import { cn } from '@/lib/utils';

export const metadata = createPageMetadata('cp', {
  openGraph: {
    images: [
      {
        url: '/cf.webp',
        width: 1200,
        height: 630,
        alt: 'CP Leaderboard - SEU CampusMate',
      },
    ],
  },
});

export const dynamic = 'force-dynamic';

export default function CPPage() {
  return (
    <div className={cn(wrap, 'pb-24 pt-12 desk:pt-20')}>
        <ToolJsonLd page="cp" />
      <header className="mb-10 desk:mb-12">
        <h1 className="text-[44px] font-medium leading-[1.02] tracking-[-0.05em] text-balance tab:text-[60px] desk:text-[72px]">
          CP Leaderboard
        </h1>
        <p className="mt-4 max-w-[520px] text-[17px] leading-[1.55] text-pretty text-muted-foreground">
          Southeast University’s competitive programmers, ranked by their current Codeforces rating.
        </p>
      </header>
      <Leaderboard />
    </div>
  );
}
