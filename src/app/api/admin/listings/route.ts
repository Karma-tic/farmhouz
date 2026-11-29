import { bad, handle, readJson } from "@/lib/api";
import { isAdmin, unauthorized } from "@/lib/admin-auth";
import { dbConfigured } from "@/lib/db";
import { saveListingsSchema } from "@/lib/listings/schema";
import { deleteListing, listAllListings, listingSlugTaken, saveListings } from "@/lib/listings/server";

/** Admin: every directory listing, with private contact details and request counts. */
export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  if (!dbConfigured()) return Response.json({ ok: true, listings: [] });
  return handle(async () => Response.json({ ok: true, listings: await listAllListings() }, { headers: { "Cache-Control": "no-store" } }));
}

/** Admin: save one listing from the editor, or import a batch (same slug updates). */
export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const parsed = saveListingsSchema.safeParse(await readJson(req));
  if (!parsed.success) return bad("Please check the highlighted fields.", 422, { issues: parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
  const { listings, previousSlug } = parsed.data;
  return handle(async () => {
    if (listings.length === 1 && previousSlug && listings[0].slug !== previousSlug && (await listingSlugTaken(listings[0].slug)))
      return bad("Another listing already uses that link.", 409, { issues: [{ path: "listings.0.slug", message: "Already taken" }] });
    await saveListings(listings, previousSlug);
    return Response.json({ ok: true, saved: listings.length });
  });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  return handle(async () => {
    await deleteListing(slug);
    return Response.json({ ok: true });
  });
}
