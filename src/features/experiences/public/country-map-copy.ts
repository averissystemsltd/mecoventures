export type BrandCountryId = 'kenya';

export type BrandCountryMapEntry = {
  id: BrandCountryId;
  /** Two-letter country code shown on listing cards (e.g. KE, TZ) */
  code: string;
  isoA3: string;
  name: string;
  headline: string;
  blurb: string;
  image: string;
  /** Operating-country polygon fill on the map */
  fill: string;
  /** Label dot marker. Matches brand color per country. */
  dotFill: string;
};

export const BRAND_OPERATING_COUNTRIES: BrandCountryMapEntry[] = [
  {
    id: 'kenya',
    code: 'KE',
    isoA3: 'KEN',
    name: 'Kenya',
    headline: 'Maasai Mara, Amboseli & the Great Migration',
    blurb:
      'Mariners Ecoventures routes across Kenya pair Maasai Mara big-cat country, Amboseli elephants below Kilimanjaro, and migration river crossings with sensible drives and lodges matched to your style.',
    image: '/assets/brand-safaris-kenya.webp',
    fill: '#2a9d8f',
    dotFill: '#2a9d8f'
  },
];

/** Countries shown on the public site. CMS may still store a wider set. */
export const BRAND_PUBLIC_COUNTRY_IDS = ['kenya'] as const;

export type BrandPublicCountryId = (typeof BRAND_PUBLIC_COUNTRY_IDS)[number];

export const BRAND_PUBLIC_COUNTRIES = BRAND_OPERATING_COUNTRIES.filter(
  (country): country is BrandCountryMapEntry & { id: BrandPublicCountryId } =>
    (BRAND_PUBLIC_COUNTRY_IDS as readonly string[]).includes(country.id)
);

export function isPublicBrandCountry(id: string): id is BrandPublicCountryId {
  return (BRAND_PUBLIC_COUNTRY_IDS as readonly string[]).includes(id);
}

export const DEFAULT_BRAND_COUNTRY_ID: BrandCountryId = 'kenya';

export const OPERATING_ISO_TO_ID = Object.fromEntries(
  BRAND_OPERATING_COUNTRIES.map((country) => [country.isoA3, country.id])
) as Record<string, BrandCountryId>;

export function getCountryById(id: BrandCountryId) {
  return BRAND_OPERATING_COUNTRIES.find((country) => country.id === id)!;
}

export function formatExperienceCountryCodes(countries: BrandCountryId[]) {
  return countries.filter(isPublicBrandCountry).map((id) => getCountryById(id).code);
}

export function formatExperienceCountryNames(countries: BrandCountryId[]) {
  return countries
    .filter(isPublicBrandCountry)
    .map((id) => getCountryById(id).name.toUpperCase())
    .join(', ');
}
