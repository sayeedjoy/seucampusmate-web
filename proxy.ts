import NextAuth from 'next-auth';
import { authConfig } from './auth.config';
import { NextResponse } from 'next/server';
import type { NextFetchEvent, NextRequest } from 'next/server';

const { auth } = NextAuth(authConfig);

const adminHandler = auth((req: NextRequest & { auth: unknown }) => {
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-pathname', req.nextUrl.pathname);
  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  response.headers.set('Pragma', 'no-cache');
  response.headers.set('Expires', '0');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'same-origin');

  return response;
});

function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false;
  const lower = acceptHeader.toLowerCase();
  if (!lower.includes('text/markdown')) return false;
  if (!lower.includes('text/html')) return true;

  const parseQ = (mime: string): number => {
    const match = lower.match(new RegExp(`${mime.replace('/', '\\/')}(?:[^,]*?;\\s*q=([0-9.]+))?`));
    if (!match) return 0;
    return match[1] ? Number.parseFloat(match[1]) : 1;
  };
  return parseQ('text/markdown') >= parseQ('text/html');
}

export default function proxy(req: NextRequest, event: NextFetchEvent) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    return adminHandler(req as never, event as never);
  }

  // Content negotiation (C1): serve clean Markdown when an agent explicitly requests text/markdown.
  if (
    req.method === 'GET' &&
    !pathname.startsWith('/api/') &&
    !pathname.startsWith('/.well-known/') &&
    prefersMarkdown(req.headers.get('accept'))
  ) {
    const mdUrl = req.nextUrl.clone();
    mdUrl.pathname = '/api/markdown';
    mdUrl.searchParams.set('path', pathname);
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set('x-markdown-path', pathname);
    return NextResponse.rewrite(mdUrl, {
      request: { headers: requestHeaders },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|llms.txt|openapi.json|brand/|.*\\.(?:png|jpg|jpeg|webp|avif|svg|ico|css|js|woff2?)$).*)',
  ],
};
