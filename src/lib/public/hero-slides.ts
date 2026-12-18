import type { HeroSlide } from './types';

function asString(value: unknown): string | null {
  return typeof value === 'string' && value.trim().length > 0 ? value : null;
}

/** Defensively parse the site_settings.hero_slides JSON into typed slides. */
export function normalizeHeroSlides(value: unknown): HeroSlide[] {
  if (!Array.isArray(value)) return [];

  return value
    .map((entry, index): HeroSlide | null => {
      if (!entry || typeof entry !== 'object') return null;
      const record = entry as Record<string, unknown>;
      const mediaUrl = asString(record.mediaUrl);
      if (!mediaUrl) return null;

      const mediaType = record.mediaType === 'video' ? 'video' : 'image';

      return {
        alt: asString(record.alt),
        heading: asString(record.heading),
        isActive: record.isActive !== false,
        mediaType,
        mediaUrl,
        posterUrl: asString(record.posterUrl),
        sortOrder: typeof record.sortOrder === 'number' ? record.sortOrder : index,
        subheading: asString(record.subheading)
      };
    })
    .filter((slide): slide is HeroSlide => slide !== null)
    .toSorted((a, b) => a.sortOrder - b.sortOrder);
}

/** Slides that should appear on the public hero (active only). */
export function activeHeroSlides(slides: HeroSlide[]): HeroSlide[] {
  return slides.filter((slide) => slide.isActive);
}

export const HOME_COVER = '/assets/journeys/dusk.webp';

export function slideSeconds(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(3, Math.min(30, Math.round(value)))
    : 7;
}

// The two original cover photos were outside the saved slider. Include them
// until the first panel save, then respect the editor's exact selection.
export function initialHomeSlides(slides: HeroSlide[]): HeroSlide[] {
  const covers = normalizeHeroSlides([
    { mediaUrl: HOME_COVER, alt: 'Elephants silhouetted against a setting sun' },
    {
      mediaUrl: '/assets/journeys/boat.webp',
      alt: 'A boat trip along the mangroves on the Kenya coast'
    }
  ]);
  return [
    ...covers.filter((cover) => !slides.some((slide) => slide.mediaUrl === cover.mediaUrl)),
    ...slides
  ].map((slide, sortOrder) => ({ ...slide, sortOrder }));
}

export function orderedSlides(slides: HeroSlide[]): HeroSlide[] {
  return normalizeHeroSlides(slides.map((slide, sortOrder) => ({ ...slide, sortOrder })));
}
