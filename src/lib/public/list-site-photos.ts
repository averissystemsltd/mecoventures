import { cache } from 'react';

import {
  assignSitePhotos,
  DROPPED_SITE_PHOTO_FILES,
  type SitePhotoMap
} from '@/lib/public/site-photos';

// Only reviewed photos belong in the catalogue. The inherited folder also
// contains other operators' signs, vehicle logos and guest photos.
export function listSitePhotoFiles(): string[] {
  return [...DROPPED_SITE_PHOTO_FILES].toSorted((a, b) => a.localeCompare(b));
}

export const getAssignedSitePhotos = cache((): SitePhotoMap => {
  return assignSitePhotos(listSitePhotoFiles());
});
