import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { db, dbConfigured } from "@/lib/db";
import type { AvailabilityInput, ListingData, ListingStatus, OwnerRequestInput } from "./schema";

/**
 * Directory listings (edited in /admin/directory). Public pages read a cached
 * list that refreshes the moment anything changes.
 */
export const LISTINGS_TAG = "listings";

export type ListingPrivate = ListingData["private"];
/** What the public site sees: never contact details or sources. */
export type Listing = Omit<ListingData, "private" | "published">;
export type AdminListing = ListingData & { requests: number; ownerRequests: number; removalRequests: number; updatedAt: string };

type Row = Record<string, unknown>;
const pub = (r: Row): Listing => {
  const d = (r.data ?? {}) as Partial<Listing>;
  return {
    slug: String(r.slug),
    name: d.name ?? String(r.slug),
    city: d.city ?? "bhopal",
    area: d.area ?? "",
    locality: d.locality ?? "",
    about: d.about ?? "",
    facts: d.facts ?? [],
    guests: d.guests ?? "",
    pool: d.pool ?? null,
    overnight: d.overnight ?? null,
    events: d.events ?? null,
    photo: d.photo ?? null,
    // older rows have no gallery or price
    gallery: Array.isArray(d.gallery) ? d.gallery.filter((g) => g && typeof g.src === "string" && g.src).map((g) => ({ src: g.src, alt: g.alt ?? "" })) : [],
    price: typeof d.price === "string" ? d.price : "",
    // older rows have no video; a video needs both the file and a poster
    video:
      d.video && typeof d.video.src === "string" && d.video.src && typeof d.video.poster === "string" && d.video.poster
        ? { src: d.video.src, poster: d.video.poster, alt: typeof d.video.alt === "string" ? d.video.alt : "" }
        : null,
    status: (r.status as ListingStatus) ?? "unclaimed",
    partnerSlug: (r.partner_slug as string) ?? "",
  };
};

/** Published listings, cached until an admin edit or an owner's removal request. */
export async function getListings(): Promise<Listing[]> {
  "use cache";
  cacheTag(LISTINGS_TAG);
  if (!dbConfigured()) {
    cacheLife("hours");
    return [];
  }
  try {
    const sql = await db();
    const rows = await sql`select slug, data, status, partner_slug from listings where published and status <> 'removed' order by sort, created_at`;
    cacheLife("max");
    return rows.map(pub);
  } catch (e) {
    console.error("[listings] couldn't load", e);
    cacheLife("hours");
    return [];
  }
}

export async function getListing(slug: string) {
  return (await getListings()).find((l) => l.slug === slug);
}

/** Name + private contact for an alert. Not cached. */
export async function getListingForAlert(slug: string): Promise<{ name: string; priv: ListingPrivate } | null> {
  const sql = await db();
  const [r] = await sql`select data, private from listings where slug = ${slug}`;
  if (!r) return null;
  return { name: String((r.data as { name?: string }).name ?? slug), priv: r.private as ListingPrivate };
}

/* ------------------------------------------------------------------ admin */
export async function listAllListings(): Promise<AdminListing[]> {
  const sql = await db();
  const rows = await sql`
    select l.*,
      (select count(*) from waitlist w where w.listing = l.slug)::int as requests,
      (select count(*) from owner_leads o where o.listing = l.slug)::int as owner_requests,
      (select count(*) from owner_leads o where o.listing = l.slug and o.kind = 'remove' and o.status = 'new')::int as removal_requests
    from listings l order by l.sort, l.created_at`;
  return rows.map((r) => ({
    ...pub(r),
    published: Boolean(r.published),
    private: { contactName: "", contactPhone: "", contactNote: "", sources: [], notes: "", ...((r.private ?? {}) as Partial<ListingPrivate>) },
    requests: Number(r.requests),
    ownerRequests: Number(r.owner_requests),
    removalRequests: Number(r.removal_requests),
    updatedAt: new Date(r.updated_at as string).toISOString(),
  }));
}

/** Insert or update listings (one from the editor, or a batch import). */
export async function saveListings(items: ListingData[], previousSlug?: string) {
  const sql = await db();
  await sql.begin(async (tx) => {
    for (const l of items) {
      const { slug, private: priv, published, status, partnerSlug, ...data } = l;
      if (previousSlug && previousSlug !== slug && items.length === 1) {
        await tx`update listings set slug = ${slug} where slug = ${previousSlug}`;
        await tx`update waitlist set listing = ${slug} where listing = ${previousSlug}`;
        await tx`update owner_leads set listing = ${slug} where listing = ${previousSlug}`;
      }
      await tx`insert into listings (slug, data, private, status, published, partner_slug, sort)
               values (${slug}, ${tx.json(data as never)}, ${tx.json(priv as never)}, ${status}, ${published}, ${partnerSlug || null}, (select coalesce(max(sort), 0) + 1 from listings))
               on conflict (slug) do update set data = excluded.data, private = excluded.private, status = excluded.status,
                 published = excluded.published, partner_slug = excluded.partner_slug, updated_at = now()`;
    }
  });
  revalidateTag(LISTINGS_TAG, "max");
}

export async function listingSlugTaken(slug: string) {
  const sql = await db();
  const [r] = await sql`select 1 from listings where slug = ${slug}`;
  return Boolean(r);
}

export async function deleteListing(slug: string) {
  const sql = await db();
  await sql`delete from listings where slug = ${slug}`;
  revalidateTag(LISTINGS_TAG, "max");
}

/* ----------------------------------------------------------------- public */
export async function createAvailabilityRequest(a: AvailabilityInput) {
  const sql = await db();
  await sql`insert into waitlist (name, phone, occasion, when_text, guests, notes, source, ref, listing, city)
            values (${a.name}, ${a.phone}, ${a.occasion || null}, ${a.when}, ${a.guests ?? null}, ${a.notes || null}, ${a.source || null}, ${a.ref || null}, ${a.listing},
                    (select data->>'city' from listings where slug = ${a.listing}))`;
}

const KIND_LABEL = { claim: "Claim listing", correct: "Correct listing", remove: "Remove listing" } as const;

/** Stores the owner's request. Removal is not automatic: the admin confirms it's really the owner, then hides the listing. */
export async function createOwnerRequest(o: OwnerRequestInput, farmName: string) {
  const sql = await db();
  await sql`insert into owner_leads (name, phone, farm_name, notes, source, listing, kind, city)
            values (${o.name}, ${o.phone}, ${farmName}, ${[KIND_LABEL[o.kind], o.message].filter(Boolean).join(": ")}, ${"Directory listing"}, ${o.listing}, ${o.kind},
                    (select data->>'city' from listings where slug = ${o.listing}))`;
}
