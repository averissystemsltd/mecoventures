export type HomeReview = {
  id: string;
  guestName: string;
  location?: string;
  source: 'Google' | 'Tripadvisor';
  quote: string;
  rating: number;
};

export type HomeReviewSource = 'google' | 'tripadvisor';

/** Shape served to the homepage reviews slider (DB-backed, with static fallback). */
export type HomeReviewItem = {
  id: string;
  authorName: string;
  authorLocation: string | null;
  rating: number;
  source: HomeReviewSource;
  body: string;
  reviewDate: string | null;
  avatarUrl: string | null;
};

export const HOME_REVIEWS_SUMMARY = {rating: 0, reviewCount: 0, count: 0, label: 'Guest reviews'};
export const HOME_REVIEWS: HomeReview[] = [];
export const FALLBACK_GOOGLE_HOME_REVIEWS: HomeReviewItem[] = [];
export const FALLBACK_HOME_REVIEWS: HomeReviewItem[] = [];
