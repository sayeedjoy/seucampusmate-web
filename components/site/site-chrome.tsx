'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteMain } from '@/components/site/site-main';

export function SiteChrome({
  header,
  footer,
  chat,
  jsonLd,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  chat: ReactNode;
  jsonLd: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? '';
  const isAdmin = pathname.startsWith('/admin');

  return (
    <>
      {!isAdmin && jsonLd}
      <div className="min-h-screen flex flex-col">
        {!isAdmin && header}
        <SiteMain bare={isAdmin}>{children}</SiteMain>
        {!isAdmin && footer}
      </div>
      {!isAdmin && chat}
    </>
  );
}
