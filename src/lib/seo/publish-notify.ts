import { revalidatePath, revalidateTag } from 'next/cache';

import { isPublicLocale, SUPPORTED_LOCALES } from '@/lib/i18n';

import { notifySearchEnginesLater } from './indexing';
import { sitemapFilePath } from './sitemap-data';

const LISTING_SEGMENTS_BY_PREFIX: Record<string, string[]> = {
  accommodations: ['', 'accommodations'],
  blog: ['', 'blog'],
  destinations: ['', 'destinations'],
  experiences: ['', 'experiences', 'tours'],
  'national-parks': ['', 'national-parks', 'tours'],
  'our-fleet': ['', 'our-fleet'],
  'safari-packages': ['', 'safari-packages', 'tours'],
  tours: ['', 'tours', 'safari-packages']
};

type PublishedContentInput = {
  listingPaths?: string[];
  locales?: string[];
  pathPrefix: string;
  slug: string;
};

function defaultListingPaths(pathPrefix: string) {
  return (LISTING_SEGMENTS_BY_PREFIX[pathPrefix] ?? ['',pathPrefix]).map(segment => '/' + segment);
}

/**
 * Revalidate + instant-index a published CMS entity across locales.
 * Only public-locale URLs are submitted to search engines; other locales 404.
 */
export function notifyPublishedContent({
  listingPaths,
  locales = SUPPORTED_LOCALES,
  pathPrefix,
  slug
}: PublishedContentInput) {
  if (!locales.some(isPublicLocale)) return;
  const paths = [...(listingPaths ?? defaultListingPaths(pathPrefix)), '/' + pathPrefix + '/' + slug];
  revalidateTag('public-catalogue', {expire: 0});
  for (const path of paths) {
    revalidatePath(path);
  }
  revalidatePath('/sitemap.xml');
  revalidateTag(`sitemap-${pathPrefix}`, 'max');
  revalidatePath('/sitemaps/pages.xml');
  revalidatePath(`/sitemaps/${pathPrefix}.xml`);
  revalidatePath(sitemapFilePath('pages'));
  revalidatePath(sitemapFilePath(pathPrefix));

  notifySearchEnginesLater(paths);
}
