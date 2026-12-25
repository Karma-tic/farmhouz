import { z } from "zod";
import { cities } from "@/content/cities";
import { INDIAN_PHONE } from "@/lib/booking/schema";

/**
 * Directory listings: farmhouses around Bhopal that we list from public facts
 * before the owner has signed up ("not yet partnered"). No photos, no prices.
 */

export const LISTING_STATUSES = ["unclaimed", "partnered", "removed"] as const;
export type ListingStatus = (typeof LISTING_STATUSES)[number];

const areaSlugs = cities.flatMap((c) => c.areas.map((a) => a.slug));
const text = (max: number) => z.string().trim().max(max);
const optionalText = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));
const photoSrc = z.string().trim().max(600).refine((s) => s.startsWith("https://") || s.startsWith("/"), "Upload a photo");

/** One photo of the farmhouse itself, shared by the owner or taken on our visit. */
export const listingPhotoSchema = z.object({
  src: photoSrc,
  alt: z.string().trim().max(200).default(""),
});

/** A short video of the farmhouse, shown first in the "Photos and video" block, with a poster frame. */
export const listingVideoSchema = z.object({
  src: photoSrc,
  /** the still shown before the video plays; without one the video isn't shown on the site */
  poster: photoSrc.or(z.literal("")).default(""),
  /** short description of what the video shows, e.g. "Walk from the terrace to the garden" */
  alt: z.string().trim().max(200).default(""),
});

/** Most photos a listing's gallery can hold (besides the cover). */
export const MAX_GALLERY_PHOTOS = 20;

const slug = z
  .string()
  .trim()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only")
  .min(3)
  .max(70);

export const listingPrivateSchema = z.object({
  contactName: text(80).default(""),
  /** the business's own public contact, for us to call; never shown on the site */
  contactPhone: text(60).default(""),
  contactNote: text(300).default(""),
  /** public pages the facts came from */
  sources: z.array(z.string().trim().url().max(600)).max(10).default([]),
  notes: text(2000).default(""),
});

export const listingSchema = z.object({
  slug,
  name: text(80).min(2, "Name the farmhouse"),
  city: z.enum(cities.map((c) => c.slug) as [string, ...string[]]).default("bhopal"),
  area: z.string().refine((a) => areaSlugs.includes(a), "Pick an area"),
  /** e.g. "Near Kerwa Dam" — keep it area-level, never an exact address */
  locality: text(80).default(""),
  about: text(600).default(""),
  /** short facts as listed publicly, e.g. "Lawn for events" */
  facts: z.array(text(120)).max(8).default([]),
  /** e.g. "Up to 150 guests for events" */
  guests: text(60).default(""),
  pool: z.boolean().nullable().default(null),
  overnight: z.boolean().nullable().default(null),
  events: z.boolean().nullable().default(null),
  /** the owner's own photo (shared with permission, or taken on our visit); null shows a labelled representative photo */
  photo: listingPhotoSchema.nullable().default(null),
  /** more of the farm's own photos, shown under "What we know"; older rows have none */
  gallery: z.array(listingPhotoSchema).max(MAX_GALLERY_PHOTOS, "Up to " + String(MAX_GALLERY_PHOTOS) + " gallery photos").default([]),
  /** the owner's price in their own words, e.g. "₹12,000 for the complete place, for 24 hours"; empty if not shared */
  price: optionalText(160).default(""),
  /** optional video shared by the owner; older rows have none */
  video: listingVideoSchema.nullable().default(null),
  status: z.enum(LISTING_STATUSES).default("unclaimed"),
  published: z.boolean().default(true),
  partnerSlug: text(60).default(""),
  private: listingPrivateSchema.default({ contactName: "", contactPhone: "", contactNote: "", sources: [], notes: "" }),
});
export type ListingInput = z.input<typeof listingSchema>;
export type ListingData = z.output<typeof listingSchema>;

export const saveListingsSchema = z.object({ listings: z.array(listingSchema).min(1).max(100), previousSlug: z.string().max(70).optional() });

/** A guest asking us to check a date at an unclaimed farmhouse. */
export const availabilitySchema = z.object({
  listing: slug,
  name: z.string().trim().min(2, "Your name, please").max(80),
  phone: z.string().trim().regex(INDIAN_PHONE, "Enter a 10-digit mobile number"),
  when: z.string().trim().min(2, "Which date or dates?").max(80),
  guests: z.number().int().min(1).max(2000).optional(),
  occasion: optionalText(40),
  notes: optionalText(600),
  source: optionalText(40),
  ref: optionalText(60),
  company: z.string().max(0).optional().or(z.literal("")),
});
export type AvailabilityInput = z.input<typeof availabilitySchema>;

export const OWNER_REQUESTS = ["claim", "correct", "remove"] as const;

/** The owner (or someone for them) claiming, correcting or removing a listing. */
export const ownerRequestSchema = z
  .object({
    listing: slug,
    kind: z.enum(OWNER_REQUESTS, { error: "Choose what you'd like us to do" }),
    name: z.string().trim().min(2, "Your name, please").max(80),
    phone: z.string().trim().regex(INDIAN_PHONE, "Enter a 10-digit mobile number"),
    message: optionalText(1000),
    company: z.string().max(0).optional().or(z.literal("")),
  })
  .refine((v) => v.kind !== "correct" || (v.message ?? "").trim().length >= 5, { path: ["message"], message: "Tell us what to correct" });
export type OwnerRequestInput = z.input<typeof ownerRequestSchema>;
