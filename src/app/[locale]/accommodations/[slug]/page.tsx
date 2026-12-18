import { pageTitle } from '@/lib/seo/metadata';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { AccommodationDetailShell } from '@/components/public/accommodations/accommodation-detail-shell';
import {
  getPublishedAccommodationBySlug,
  getRelatedAccommodationsInRegion
} from '@/features/accommodations/public/service';
import { absoluteUrl, buildAlternates } from '@/lib/seo';

type AccommodationPageProps = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateMetadata(props: AccommodationPageProps): Promise<Metadata> {
  const { locale, slug } = await props.params;
  const accommodation = await getPublishedAccommodationBySlug(locale, slug);

  if (!accommodation) notFound();

  const canonical = absoluteUrl(`/accommodations/${accommodation.slug}`);
  const title =
    accommodation.seoTitle || `${accommodation.name} | Safari Accommodation | Mariners Ecoventures`;
  const description = accommodation.seoDescription || accommodation.excerpt || '';

  return {
    title: pageTitle(title),
    description,
    alternates: {
      canonical,
      languages: await buildAlternates({
        table: 'accommodation_translations',
        parentId: accommodation.id,
        parentKey: 'accommodation_id',
        pathBuilder: (item) => `/accommodations/${item.slug}`
      })
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'website',
      images: accommodation.imageUrl
        ? [{ url: accommodation.imageUrl, alt: accommodation.imageAlt || title }]
        : []
    }
  };
}

export default async function AccommodationDetailPage(props: AccommodationPageProps) {
  const { locale, slug } = await props.params;
  const accommodation = await getPublishedAccommodationBySlug(locale, slug);

  if (!accommodation) notFound();

  const relatedAccommodations = await getRelatedAccommodationsInRegion(locale, {
    country: accommodation.country,
    excludeId: accommodation.id,
    region: accommodation.region
  });

  return (
    <AccommodationDetailShell
      accommodation={accommodation}
      locale={locale}
      relatedAccommodations={relatedAccommodations}
    />
  );
}
