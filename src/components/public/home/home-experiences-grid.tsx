'use client';
import { catalogImageUrl } from '@/lib/public/catalog-image';

import Image from 'next/image';
import Link from 'next/link';

import { Icons } from '@/components/icons';
import type { PublicExperience } from '@/features/experiences/public/types';
import {
  HOME_EXPERIENCE_CATEGORIES,
  sortExperienceCategoriesBySearchPopularity,
  sortExperiencesBySearchPopularity
} from '@/lib/public/home-content';
import { localePath } from '@/lib/public/locale-path';
import { homeExperiencePhotoSlot } from '@/lib/public/site-photos';
import { useSitePhotos } from '@/components/public/site-photos-provider';

const HOME_EXPERIENCE_GRID_LIMIT = 6;

type HomeExperienceGridItem = {
  blurb: string;
  href: string;
  id: string;
  imageAlt: string;
  imageUrl: string | null;
  title: string;
};

function firstSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';

  const periodIndex = trimmed.indexOf('.');
  if (periodIndex === -1) return trimmed;

  return trimmed.slice(0, periodIndex + 1);
}

function mapPublishedExperience(experience: PublicExperience): HomeExperienceGridItem {
  return {
    blurb: firstSentence(experience.summary ?? ''),
    href: experience.href,
    id: experience.id,
    imageAlt: experience.imageAlt ?? experience.title,
    imageUrl: experience.imageUrl,
    title: experience.title
  };
}

type HomeExperiencesGridProps = {
  experiences: PublicExperience[];
  locale: string;
};

export function HomeExperiencesGrid({ experiences, locale }: HomeExperiencesGridProps) {
  const photos = useSitePhotos();
  const fallbackPool = [
    photos['home-experience-family'],
    photos['home-experience-honeymoon'],
    photos['home-experience-luxury'],
    photos['home-experience-migration'],
    photos['home-experience-big-five'],
    photos['home-experience-photography']
  ];
  const items = (
    experiences.length
      ? sortExperiencesBySearchPopularity(experiences).map((experience, index) => {
          const mapped = mapPublishedExperience(experience);
          return {
            ...mapped,
            imageUrl: mapped.imageUrl ?? fallbackPool[index % fallbackPool.length] ?? null
          };
        })
      : sortExperienceCategoriesBySearchPopularity(HOME_EXPERIENCE_CATEGORIES).map((category) => {
          const slot = homeExperiencePhotoSlot(category.id);
          return {
            blurb: firstSentence(category.blurb),
            href: localePath(locale, category.href),
            id: category.id,
            imageAlt: category.imageAlt,
            imageUrl: slot ? photos[slot] : category.imageUrl,
            title: category.title
          };
        })
  ).slice(0, HOME_EXPERIENCE_GRID_LIMIT);

  return (
    <section className='me-styles brand-section'>
      <div className='brand-container'>
        <header className='me-experience-heading'>
          <h2>What draws you to Kenya?</h2>
          <p>
            Follow the migration, climb Mount Kenya or unwind by the Indian Ocean. Choose where your
            trip begins.
          </p>
        </header>
        <div className='me-index'>
          {items.map((item, index) => {
            const repeat = items
              .slice(0, index)
              .some((previous) => previous.imageUrl === item.imageUrl);
            return (
              <Link prefetch={false} href={item.href} key={item.id}>
                <span className='me-thumb'>
                  <Image
                    alt=''
                    fill
                    sizes='110px'
                    src={
                      !item.imageUrl || repeat
                        ? '/assets/journeys/acacia.webp'
                        : catalogImageUrl(item.imageUrl)
                    }
                  />
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <span>{item.blurb}</span>
                </span>
                <Icons.arrowRight aria-hidden />
              </Link>
            );
          })}
        </div>
        <div className='me-all-experiences'>
          <Link prefetch={false} href={localePath(locale, '/experiences')} className='me-text-link'>
            All experiences <Icons.arrowRight />
          </Link>
        </div>
      </div>
    </section>
  );
}
