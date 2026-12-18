import { revalidatePath, revalidateTag } from 'next/cache';

import { safariMarkets } from '@/lib/public/safari-markets';

export function revalidateTourPublicPaths() {
  revalidateTag('public-catalogue', {expire: 0});
  revalidateTag('tours', 'max');
  revalidateTag('sitemap-tours', 'max');
  revalidatePath('/');
  revalidatePath(`/tours`);
  for (const market of Object.keys(safariMarkets)) {
    revalidatePath(`/safaris/${market}`);
  }
  revalidatePath(`/safari-packages`);
}
