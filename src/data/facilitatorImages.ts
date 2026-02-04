/**
 * Centralized Facilitator Image References
 *
 * This file provides a single source of truth for facilitator images.
 * Images are stored in /public/facilitators/ and referenced with absolute paths.
 *
 * Usage:
 * import { StephImage, ShannonImage, FallbackImage } from '@/data/facilitatorImages';
 */

export const StephImage = "/facilitators/steph.png";
export const ShannonImage = "/facilitators/shannon.png";

// Fallback image using a data URI with the existing design system colors
export const FallbackImage = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23d1e7dd'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui, sans-serif' font-size='20' fill='%2364a980'%3EImage Not Available%3C/text%3E%3C/svg%3E";

/**
 * Validates if an image path is accessible
 * Used for build-time or runtime validation
 */
export const validateImagePath = (path: string): boolean => {
  if (!path || typeof path !== 'string') {
    console.warn(`[Facilitator Images] Invalid image path: ${path}`);
    return false;
  }

  if (!path.startsWith('/facilitators/')) {
    console.warn(`[Facilitator Images] Image path should be absolute: ${path}`);
    return false;
  }

  if (!path.endsWith('.png') && !path.endsWith('.jpg') && !path.endsWith('.jpeg')) {
    console.warn(`[Facilitator Images] Unexpected file extension: ${path}`);
    return false;
  }

  return true;
};

// Validate paths on module load (development warning only)
if (import.meta.env.DEV) {
  validateImagePath(StephImage);
  validateImagePath(ShannonImage);
}

export default {
  steph: StephImage,
  shannon: ShannonImage,
  fallback: FallbackImage,
};
