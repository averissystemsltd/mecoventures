export const ABOUT_HERO_DEFAULTS = {
  title: 'About Us',
  description:
    'Mariners Ecoventures operates Kenya safaris. We plan private itineraries around your dates, budget and how you like to travel, and stay with the trip from the first quote to the last day on the road.'
} as const;

export const ABOUT_OPERATIONS = {
  title: 'Where We Operate',
  description: 'Our itineraries connect the wildlife reserves, highlands and Indian Ocean coast of Kenya.'
} as const;

export const ABOUT_STORY = {
  title: 'Who We Are',
  paragraphs: [
    'Mariners Ecoventures is a Kenya safari operator planning wildlife experiences, wildlife holidays, beach extensions, mountain climbing trips and private safari itineraries.',
    'Our team focuses on clear communication, reliable transport, local expertise and smooth travel planning across Kenya.',
    'You send dates, who is travelling, and how you like to travel. We send a private itinerary with the price and what is included, usually within 24 hours. On the road, the same driver-guide stays with you.',
    'Mariners Ecoventures crafts bespoke adventures across Kenya around you, your story, your pace, and your budget.'
  ],
  imageUrl: '/assets/Elephant-in-Amboseli-National-Park-2.jpeg',
  imageAlt: 'Elephants crossing Amboseli with Mount Kilimanjaro behind, on a Mariners Ecoventures safari',
  insetImageUrl: '/assets/site-photos/Guided-Nature-walks.jpg',
  insetImageAlt: 'Guided walk in Kenya',
  imageNote:
    'We plan the itinerary. The same vehicle and driver-guide carry it out from the first pickup to the last park gate.',
  ctaLabel: 'View Our Tours'
} as const;

export const ABOUT_GALLERY = {
  title: 'Our Past Safaris at a Glance',
  itemAlt: 'Guests, wildlife, and landscapes from Mariners Ecoventures'
} as const;

export type AboutAdvantageItem = {
  iconSrc: string;
  title: string;
  text: string;
};

export const ABOUT_WHY_TRAVEL = {
  title: 'We Make Your Safari a Story Worth Telling',
  intro:
    'Handpicked routes, expert guides, and planning that stays with you from the first reply to the last game drive. Your safari is tailored to your pace, style, and interests.',
  ctaLabel: 'Help Me Plan',
  secondaryCtaLabel: 'View Safari Tours',
  items: [
    {
      iconSrc: '/assets/cta-icon-1.svg',
      title: 'Stress-Free Planning',
      text: 'Transport, accommodation, and logistics handled carefully for a secure journey.'
    },
    {
      iconSrc: '/assets/cta-icon-2.svg',
      title: 'Authentic Journeys',
      text: 'Real local connections and routes that go beyond the typical tourist trails.'
    },
    {
      iconSrc: '/assets/cta-icon-3.svg',
      title: 'Expert Safari Guides',
      text: 'Guides who know the parks and ground conditions in Kenya.'
    },
    {
      iconSrc: '/assets/cta-icon-4.svg',
      title: 'Personalized Service',
      text: 'We tailor each safari around your interests, pace, comfort level, and budget.'
    }
  ] satisfies AboutAdvantageItem[]
};

export const ABOUT_VISION_MISSION = {
  vision: {
    label: 'Our Vision',
    body: 'Our vision is to be a trusted African safari partner, known globally for authenticity, professionalism, and responsible travel.'
  },
  mission: {
    label: 'Our Mission',
    body: 'To conduct ethical and profitable business by providing services to our customers through committed personnel and upholding the spirit of comradeship among all the players in Kenya travel industry.'
  },
  teamImageUrl: '/assets/brand-safaris-kenya.webp',
  teamImageAlt: 'Mariners Ecoventures team in Kenya',
  missionImageUrl: '/assets/site-photos/mariners-amboseli.jpg',
  missionImageAlt:
    'Mariners Ecoventures team at the Cape of Good Hope, the south-western tip of the African continent'
} as const;

export const ABOUT_GUIDES_INTRO = {
  eyebrow: 'Safari Guides',
  title: 'Professional Guides Who Know the Bush',
  description:
    'Guides bring interpretation, walking safaris, primate trekking expertise, and deep park knowledge to every itinerary.',
  imageUrl: '/assets/12-Offbeat-Mara-game-drive-zebra-C_OS.jpg',
  imageAlt: 'Mariners Ecoventures guide on a game drive near wildlife'
} as const;

export const ABOUT_DRIVERS_INTRO = {
  eyebrow: 'Driver Guides',
  title: 'Skilled on the Tracks, Focused on Your Comfort',
  description:
    'Driver guides are the face of your safari, expert at wildlife spotting, bush driving, and guest safety on every mile of your route.',
  imageUrl: '/assets/brand-safaris-kenya.webp',
  imageAlt: 'Lion resting in the grass on a game drive'
} as const;

export const ABOUT_TEAM_SECTION = {
  staff: {
    eyebrow: 'Company Team',
    title: 'The People Behind Your Safari',
    description:
      'Leadership, operations, reservations, and guest care. The Nairobi team that coordinates every safari before your vehicle leaves the city.',
    emptyTitle: 'Team profiles coming soon',
    emptyMessage:
      'Published staff profiles will appear here once they are added in the Mariners Ecoventures portal under Team Members.'
  },
  safari_guide: {
    eyebrow: 'Safari Guides',
    title: 'Meet Our Professional Safari Guides',
    description: ABOUT_GUIDES_INTRO.description,
    emptyTitle: 'Safari guides coming soon',
    emptyMessage:
      'Published safari guide profiles will appear here once they are added and published in the Mariners Ecoventures portal under Team Members.'
  },
  driver: {
    eyebrow: 'Driver Guides',
    title: 'Meet Our Driver Guides',
    description: ABOUT_DRIVERS_INTRO.description,
    emptyTitle: 'Driver guides coming soon',
    emptyMessage:
      'Published driver-guide profiles will appear here once they are added and published in the Mariners Ecoventures portal under Team Members.'
  }
} as const;

export const ABOUT_TAB_CONFIG = [
  { id: 'about', label: 'Who We Are' },
  { id: 'team', label: 'Our Team' },
  { id: 'guides', label: 'Safari Guides' },
  { id: 'drivers', label: 'Driver Guides' }
] as const;
