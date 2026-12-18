export const DEFAULT_PUBLIC_SITE_URL = 'https://mecoventures.com';

function withPublicCanonicalHost(raw: string) {
  const url = new URL(raw);
  if (url.hostname === 'www.mecoventures.com') url.hostname = 'mecoventures.com';
  if (url.hostname === 'mecoventures.com')
    url.pathname = url.pathname.replace(/^\/(?:en|fr|de|es|sw|zh|it)(?=\/|$)/, '') || '/';
  return url.toString();
}

export function absoluteUrl(path = '/') {
  if (/^https?:\/\//i.test(path)) return withPublicCanonicalHost(path);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_PUBLIC_SITE_URL;
  const normalizedSiteUrl = siteUrl.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  return withPublicCanonicalHost(`${normalizedSiteUrl}${normalizedPath}`);
}

/** Same as absoluteUrl; named for sitemap/robots crawl URLs. */
export function crawlAbsoluteUrl(path = '/') {
  return absoluteUrl(path);
}
