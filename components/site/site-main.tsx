'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { isMarketingRoute } from '@/lib/marketing-routes';
import { cn } from '@/lib/utils';

/** Page body. Marketing pages start under the floating nav, tool pages below it. */
export function SiteMain({ children, bare }: { children: ReactNode; bare: boolean }) {
  const pathname = usePathname();
  return (
    <main className={cn('flex-1', !bare && !isMarketingRoute(pathname) && 'pt-20')}>
      {children}
    </main>
  );
}
