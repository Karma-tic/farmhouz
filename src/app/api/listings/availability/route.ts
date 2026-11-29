import { after } from "next/server";
import { bad, handle, originOf, readJson } from "@/lib/api";
import { availabilitySchema } from "@/lib/listings/schema";
import { createAvailabilityRequest, getListing, getListingForAlert } from "@/lib/listings/server";
import { notifyAdminNote } from "@/lib/notify";

/** A guest asks us to check a date at a directory farmhouse; we call the owner. */
export async function POST(req: Request) {
  return handle(async () => {
    const parsed = availabilitySchema.safeParse(await readJson(req));
    if (!parsed.success) return bad("Please check the highlighted fields.", 422, { errors: parsed.error.flatten().fieldErrors });
    const a = parsed.data;
    if (a.company) return Response.json({ ok: true });
    const listing = await getListing(a.listing);
    if (!listing) return bad("This farmhouse isn't listed any more. Please pick another, or WhatsApp us.", 404);
    await createAvailabilityRequest(a);
    const origin = originOf(req);
    after(async () => {
      const info = await getListingForAlert(a.listing);
      const p = info?.priv;
      await notifyAdminNote(
        `Availability request · ${listing.name}${listing.status === "unclaimed" ? " (not partnered)" : ""}`,
        [
          `${a.name} · ${a.phone}`,
          `When: ${a.when}`,
          a.guests && `Guests: ${a.guests}`,
          a.occasion && `Occasion: ${a.occasion}`,
          a.notes && `Note: ${a.notes}`,
          (a.source || a.ref) && `Heard via: ${[a.source, a.ref && `link ${a.ref}`].filter(Boolean).join(" · ")}`,
          p && (p.contactPhone || p.contactName) && `\nOwner contact: ${[p.contactName, p.contactPhone].filter(Boolean).join(" · ")}${p.contactNote ? ` (${p.contactNote})` : ""}`,
          p?.sources?.[0] && `Listing source: ${p.sources[0]}`,
          `\n${origin}/admin/waitlist`,
        ]
          .filter(Boolean)
          .join("\n"),
      );
    });
    return Response.json({ ok: true });
  });
}
