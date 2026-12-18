// Central brand configuration. These are fallbacks only — at runtime, contact
// details, social links, logo, favicon, and theme color are read from the
// Supabase `site_settings` table and remain editable in the portal.
// Public phones/email prefer NEXT_PUBLIC_* env values when set.

function envText(key: string, fallback: string): string {
  return process.env[key]?.trim() || fallback;
}

export const BRAND_SITE_NAME = 'Mariners Ecoventures';

export const BRAND_FOOTER_DESCRIPTION =
  'Mariners Ecoventures crafts bespoke adventures across Kenya around you, your story, your pace, and your budget.';

/** Homepage hero + meta copy. The supporting line is the page description. */
export const HOME_PAGE_COPY = {
  title: 'Kenya safaris designed around your budget, style and dates',
  description:
    'Request a free quote from Mariners Ecoventures. We send a tailor-made itinerary with the price and what is included, usually within 24 hours.'
} as const;

/** Shared contact hero + meta copy so the visible description is the page description. */
export const CONTACT_PAGE_COPY = {
  title: 'Request a Free Safari Quote',
  description:
    'Tell us about the safari you have in mind in Kenya. Our planners will send a free quote and reply within 24 hours. No payment is collected on this website.'
} as const;

export const BRAND_PHONE = envText('NEXT_PUBLIC_PHONE_PRIMARY', '');
export const BRAND_PHONE_SECONDARY = envText('NEXT_PUBLIC_PHONE_SECONDARY', '');

/** Registered legal entity used on policy and booking documents. */
export const BRAND_LEGAL_NAME = 'Mariners Ecoventures';

export const BRAND_CONTACT_DEFAULTS = {
  companyName: 'Mariners Ecoventures',
  email: envText('NEXT_PUBLIC_BRAND_EMAIL', 'info@mecoventures.com'),
  secondaryEmail: envText('NEXT_PUBLIC_BRAND_EMAIL_SECONDARY', 'info@mecoventures.com'),
  phonePrimary: BRAND_PHONE,
  phoneSecondary: BRAND_PHONE_SECONDARY,
  phoneOffice: envText('NEXT_PUBLIC_PHONE_OFFICE', BRAND_PHONE),
  addressShort: 'Kenya',
  postalAddress: '',
  katoAddress: ''
} as const;

/** Google Maps embed query for the contact page map. */
export const BRAND_MAP_QUERY = `${BRAND_CONTACT_DEFAULTS.companyName}, ${BRAND_CONTACT_DEFAULTS.addressShort}`;

// Ocean, sunset and palm tones from the Mariners wordmark.
export const BRAND_COLORS = {
  primary: '#004372',
  primaryDark: '#062e49',
  warmGold: '#ed812f',
  espressoBrown: '#004372',
  charcoal: '#132e40',
  ivory: '#faf5e9',
  white: '#FFFFFF',
  lime: '#ffba55',
  forest: '#006947'
} as const;

export const BRAND_LOGO_PATH = '/assets/mariners-ecoventures.jpg';
export const BRAND_LOGO_WIDTH = 1323;
export const BRAND_LOGO_HEIGHT = 277;

export const BRAND_FAVICON_PATH = '/assets/mariners-icon.svg';

export const BRAND_PORTAL_AUTH_IMAGE = {
  src: '/assets/Elephant-in-Amboseli-National-Park-2.jpeg',
  alt: 'Elephants walking across Amboseli National Park with Mount Kilimanjaro in the background'
} as const;

export const BRAND_TRIPADVISOR = {
  url: '/contact',
  logoPath: '/assets/tripadvisor-logo-primary.svg',
  wordmarkPath: '/assets/tripadvisor-wordmark-dark.svg',
  logoWidth: 200,
  logoHeight: 48,
  alt: 'Tripadvisor',
  rating: '',
  reviewLabel: 'Reviews'
} as const;

export const BRAND_GOOGLE_REVIEWS = {
  url: '/contact',
  mapsUrl: 'https://maps.google.com/?q=Kenya',
  kgmid: '',
  featureId: '',
  rating: '',
  reviewCount: 0,
  logoPath: '/assets/google-g.svg',
  logoWidth: 72,
  logoHeight: 72,
  alt: 'Google'
} as const;

// TODO(client): update with the Mariners Ecoventures KATO membership profile when available.
export const BRAND_KATO = {
  url: 'https://katokenya.org/',
  logoPath: '/assets/kato-logo.jpg',
  logoWidth: 217,
  logoHeight: 217,
  alt: 'KATO Bonded Member'
} as const;

export const BRAND_CONTACT_RESPONSE = {
  imagePath: '/assets/TravellerQuestion@2x.png',
  imageWidth: 140,
  imageHeight: 180,
  alt: 'Safari quote response within 24 hours'
} as const;

export const BRAND_SAFARI_BOOKINGS = {
  url: '/contact',
  logoPath: '/assets/safari_bookings.png',
  logoWidth: 348,
  logoHeight: 145,
  alt: 'SafariBookings'
} as const;

export const BRAND_TRA = {
  url: 'https://tra.go.ke/',
  logoPath: '/assets/tra-logo.png',
  logoWidth: 584,
  logoHeight: 204,
  alt: 'Tourism Regulatory Authority'
} as const;

export const BRAND_MAGICAL_KENYA = {
  url: 'https://magicalkenya.com/',
  logoPath: '/assets/magicalkenya.jpg',
  logoWidth: 1024,
  logoHeight: 605,
  alt: 'Magical Kenya'
} as const;

export const BRAND_KPSGA = {
  url: 'https://safariguides.org/',
  logoPath: '/assets/kpsga-logo.png',
  logoWidth: 364,
  logoHeight: 139,
  alt: 'Kenya Professional Safari Guides Association'
} as const;

// WhatsApp business number for the public floating button, header, and contact
// page. Overridable per-environment via NEXT_PUBLIC_WHATSAPP_NUMBER.
export const BRAND_WHATSAPP = {
  phone: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || BRAND_PHONE,
  message:
    "Hello Mariners Ecoventures! I'd like help planning my Kenya safari. Could you guide me on destinations, travel dates, group size, and the best options for my trip?"
} as const;

/**
 * Tawk.to live-chat widget. Property and widget ids are public by design (they
 * ship in the browser). Override per-environment with NEXT_PUBLIC_TAWK_PROPERTY_ID
 * / NEXT_PUBLIC_TAWK_WIDGET_ID; leave the property id blank to disable the widget.
 * Disabled by default until the client provides their own Tawk property.
 */
export const BRAND_TAWK = {
  propertyId: process.env.NEXT_PUBLIC_TAWK_PROPERTY_ID || '',
  widgetId: process.env.NEXT_PUBLIC_TAWK_WIDGET_ID || ''
} as const;

/** Hero background for the public contact page. */
export const BRAND_CONTACT_HERO = {
  imageUrl: '/assets/Elephant-in-Amboseli-National-Park-2.jpeg',
  imageAlt: 'Elephants walking in Amboseli National Park with Mount Kilimanjaro behind'
} as const;

/** Default About page hero — swap for /assets/about-hero.jpg when a dedicated brand photo is ready. */
export const BRAND_ABOUT_HERO = {
  imageUrl: '/assets/brand-safaris-kenya.webp',
  imageAlt: 'Mariners Ecoventures vehicle on the plains of Kenya'
} as const;

export const BRAND_PUBLIC_HERO_IMAGES = {
  experiences: {
    imageUrl: '/assets/Saruni-Basecamp-The-Great-Migration-river-crossing.jpg',
    imageAlt: 'Wildebeest crossing the Mara River during the Great Migration in Kenya'
  },
  destinations: {
    imageUrl: '/assets/brand-safaris-kenya.webp',
    imageAlt: 'Safari vehicle on the plains of Kenya with acacia trees on the horizon'
  },
  tours: {
    imageUrl: '/assets/Elephant-in-Amboseli-National-Park-2.jpeg',
    imageAlt: 'Elephants walking across Amboseli National Park with Mount Kilimanjaro behind'
  },
  fleet: {
    imageUrl: '/assets/brand-safaris-kenya.webp',
    imageAlt: 'Mariners Ecoventures safari vehicle prepared for a Kenya game drive'
  },
  accommodations: {
    imageUrl: '/assets/Saruni-Basecamp-The-Great-Migration-river-crossing.jpg',
    imageAlt: 'Luxury safari camp overlooking the Mara River during the Great Migration'
  }
} as const;

// TODO(client): update with the real Mariners Ecoventures social profiles.
export const BRAND_SOCIAL_DEFAULTS = {
  facebook: '',
  instagram: '',
  linkedin: '',
  twitter: '',
  youtube: ''
} as const;
