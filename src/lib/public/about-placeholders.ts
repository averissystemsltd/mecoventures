/** Placeholder About page content for partners and testimonials until dedicated CMS ships. */

export type AboutTestimonial = {
  id: string;
  guestName: string;
  country: string;
  quote: string;
  tourLabel: string;
  rating: number;
  imageUrl?: string;
};

export type AboutPartner = {
  id: string;
  name: string;
  description: string;
  category: 'regulatory' | 'industry' | 'conservation' | 'platform';
  logoPath?: string;
  url?: string;
};

export const ABOUT_TAB_IDS = ['about', 'team', 'guides', 'drivers'] as const;
export type AboutTabId = (typeof ABOUT_TAB_IDS)[number];

export const PLACEHOLDER_TESTIMONIALS: AboutTestimonial[] = [];
export const PLACEHOLDER_PARTNERS: AboutPartner[] = [];
