import type { Venue } from '@/types';

// First non-empty photo (empty strings are skipped, same rule as the detail page)
export const getVenueCoverPhoto = (venue: Venue): string | null =>
  [venue.coverPhoto, ...(venue.otherPhotos ?? [])].find(Boolean) ?? null;
