const LOCALIZED_ROUTE_STEMS = new Set([
  '/about',
  '/contact',
  '/disclaimer',
  '/faq',
  '/hair-colors',
  '/custom-order',
  '/custom-order-builder',
  '/hair-system-size-calculator',
  '/salon-wholesale',
  '/oem-odm',
  '/manufacturing-quality',
  '/support',
  '/shipping-returns',
  '/privacy',
  '/find-your-hair-system',
  '/ai-answer-center',
  '/search',
  '/terms',
  '/cart',
]);

export function isLocalizedRoute(pathWithoutLang: string): boolean {
  let p = pathWithoutLang.split('?')[0].split('#')[0];
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1);
  if (p === '' || p === '/') return true;
  if (LOCALIZED_ROUTE_STEMS.has(p)) return true;
  if (p === '/products' || p.startsWith('/products/')) return true;
  if (p === '/collections' || p.startsWith('/collections/')) return true;
  if (p === '/guides' || p.startsWith('/guides/')) return true;
  return false;
}

export function isRootOnlyRoute(pathWithoutLang: string): boolean {
  return !isLocalizedRoute(pathWithoutLang);
}