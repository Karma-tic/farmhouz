import { photos } from "@/content/photos";
import type { Media } from "@/content/types";
import type { ListingData } from "./schema";

/**
 * The photo shown for a directory listing: the owner's own photo when we have one,
 * otherwise a real stock photograph of a similar kind of place, always labelled
 * "Representative photo" on the site. We never copy photos from other sites.
 */
const POOL = [photos.pool, photos.poolAerial];
const EVENTS = [photos.lawn, photos.stringLights, photos.farmhouse, photos.stringLightsPath];
const STAY = [photos.farmhouse, photos.farmhousePalms, photos.lawn, photos.mist, photos.sunset];

export type ListingPhoto = Media & { representative: boolean };

export function listingPhoto(l: Pick<ListingData, "slug" | "name" | "pool" | "events" | "photo">): ListingPhoto {
  if (l.photo?.src) return { src: l.photo.src, alt: l.photo.alt || l.name, representative: false };
  const set = l.pool ? POOL : l.events ? EVENTS : STAY;
  const n = [...l.slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const p = set[n % set.length];
  return { ...p, representative: true };
}
