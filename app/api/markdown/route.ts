import { NextRequest } from 'next/server';
import { renderMarkdownForPath } from '@/lib/markdown-pages';

export const dynamic = 'force-dynamic';

export function GET(request: NextRequest) {
  const path =
    request.headers.get('x-markdown-path') ||
    request.nextUrl.searchParams.get('path') ||
    '/';
  const body = renderMarkdownForPath(path);

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
