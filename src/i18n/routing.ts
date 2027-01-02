import { defaultLang } from './config';
import { isRootOnlyRoute } from './root-only';

export const LOCALIZED_ROUTES = new Set([
  '/disclaimer',
  '/privacy',
  '/terms',
  '/cart',
  '/products',
  '/collections',
  '/hair-colors',
  '/custom-order',
  '/custom-order-builder',
  '/hair-system-size-calculator',
  '/salon-wholesale',
  '/oem-odm',
  '/manufacturing-quality',
  '/support',
  '/shipping-returns',
  '/faq',
  '/about',
  '/contact',
  '/guides',
  '/find-your-hair-system',
  '/ai-answer-center',
  '/search',
]);

export function localizeHref(href: string | URL | undefined | null, locale: string): string {
  const str = typeof href === 'string' ? href : href?.toString() || '';
  if (!str || !str.startsWith('/') || str.startsWith('//')) return str || '';
  if (locale === defaultLang) return str;
  const base = str.split('?')[0].split('#')[0];
  if (base === '/') return str;
  if (isRootOnlyRoute(base)) return str;
  if ([...LOCALIZED_ROUTES].some((r) => base === r || base.startsWith(r + '/'))) {
    return '/' + locale + str;
  }
  return str;
}

export function entityForHref(href?: string): string {
  if (!href) return 'page';
  const path = href.replace(/^\/+/g, '');
  if (path === '' || path === 'home') return 'brand';
  if (path.startsWith('products/compare')) return 'product';
  if (path.startsWith('products')) return 'product';
  if (path.startsWith('collections')) return 'product';
  if (path.startsWith('guides')) return 'guide';
  if (path.startsWith('news') || path.startsWith('blog')) return 'article';
  if (path.startsWith('about')) return 'brand';
  if (path.startsWith('services') || path.startsWith('pricing') || path.startsWith('contact')) return 'service';
  return 'page';
}