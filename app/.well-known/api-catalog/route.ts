import { siteConfig } from '@/site.config';

export const dynamic = 'force-static';

/**
 * RFC 9727 API Catalog discovery document.
 * https://www.rfc-editor.org/rfc/rfc9727
 */
export function GET() {
  const { url } = siteConfig;

  const catalog = {
    linkset: [
      {
        anchor: `${url}/api`,
        'service-desc': [
          {
            href: `${url}/openapi.json`,
            type: 'application/openapi+json',
          },
        ],
        'service-doc': [
          {
            href: `${url}/llms.txt`,
            type: 'text/plain',
          },
        ],
        status: [
          {
            href: `${url}/api/mobile/health`,
            type: 'application/json',
          },
        ],
      },
    ],
  };

  return new Response(JSON.stringify(catalog, null, 2), {
    status: 200,
    headers: {
      'Content-Type':
        'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
