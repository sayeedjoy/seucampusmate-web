const MARKETING_ROUTES = new Set([
  '/',
  '/tools',
  '/about',
  '/pricing',
  '/contact',
  '/privacy',
  '/terms',
  '/refund-policy',
]);

/** Marketing pages draw under the floating nav and are always light. Everything else keeps the chosen theme. */
export const isMarketingRoute = (pathname: string | null) =>
  pathname !== null && MARKETING_ROUTES.has(pathname);
