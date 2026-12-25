import type { ListingData } from "./schema";

type Priced = Pick<ListingData, "price" | "facts">;

/** A fact that already states the price, e.g. "Current price: ₹12,000 for the complete place, for 24 hours". */
const PRICE_FACT = /₹|\bprice\b|\brs\.?\s*\d/i;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9₹]+/g, " ").trim();

/** The owner has shared a price: in the price field, or as one of the facts. */
export function listingHasPrice(l: Priced) {
  return Boolean(l.price?.trim()) || l.facts.some((f) => PRICE_FACT.test(f));
}

/**
 * The price to add to the facts list from the price field. Empty when there's no price,
 * or when a fact already says it, so the price never shows twice.
 */
export function listingPriceLine(l: Priced): string {
  const price = l.price?.trim() ?? "";
  if (!price) return "";
  const p = norm(price);
  const repeated = l.facts.some((f) => {
    const n = norm(f);
    return n === p || n.includes(p) || (PRICE_FACT.test(f) && p.includes(n));
  });
  return repeated ? "" : price;
}

/** The line under "What we know", saying only what is still missing. */
export function listingShareNote(hasOwnPhotos: boolean, hasPrice: boolean) {
  const location = "The exact location is shared after booking.";
  if (hasOwnPhotos && hasPrice) return location;
  if (hasOwnPhotos) return "Prices come once the owner shares them with us. " + location;
  return "Prices and real photos come once the owner shares them with us. " + location;
}
