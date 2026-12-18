import { BRAND_FAVICON_PATH } from '@/config/brand';
import { crawlAbsoluteUrl } from '@/lib/seo/absolute-url';

export function resolveSiteFaviconUrl(faviconUrl: string | null | undefined): string {
  return faviconUrl?.trim() || BRAND_FAVICON_PATH;
}

export function resolveAbsoluteSiteFaviconUrl(
  faviconUrl: string | null | undefined,
  siteUrl = crawlAbsoluteUrl('/')
): string {
  const resolved = resolveSiteFaviconUrl(faviconUrl);
  if (resolved.startsWith('http://') || resolved.startsWith('https://')) {
    return resolved;
  }
  return new URL(resolved, siteUrl).toString();
}

export function resolveFaviconMimeType(url: string): string {
  const normalized = url.split('?')[0]?.toLowerCase() ?? '';
  if (normalized.endsWith('.svg')) return 'image/svg+xml';
  if (normalized.endsWith('.webp')) return 'image/webp';
  if (normalized.endsWith('.jpg') || normalized.endsWith('.jpeg')) return 'image/jpeg';
  if (normalized.endsWith('.ico')) return 'image/x-icon';
  return 'image/png';
}

/**
 * Metadata icons must point at the CMS/settings favicon URL directly.
 * Do not emit Next file-convention `/favicon.ico?…` links — those can win in
 * browsers and show a stale/default icon instead of the panel branding asset.
 */
export function buildFaviconMetadataIcons(
  faviconUrl: string | null | undefined,
  options?: { cacheKey?: string | null }
) {
  const source = resolveSiteFaviconUrl(faviconUrl);
  const type = resolveFaviconMimeType(source);
  const cacheKey = options?.cacheKey?.trim();
  const href =
    cacheKey && cacheKey.length > 0
      ? `${source}${source.includes('?') ? '&' : '?'}v=${encodeURIComponent(cacheKey)}`
      : source;

  return {
    icon: [
      { url: href, type, sizes: 'any' },
      { url: '/api/site-favicon', type, sizes: 'any' }
    ],
    apple: [{ url: href, sizes: '180x180', type }],
    shortcut: href
  };
}
