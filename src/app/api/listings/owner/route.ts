import { after } from "next/server";
import { bad, handle, originOf, readJson } from "@/lib/api";
import { ownerRequestSchema } from "@/lib/listings/schema";
import { createOwnerRequest, getListingForAlert } from "@/lib/listings/server";
import { notifyAdminNote } from "@/lib/notify";

const SUBJECT = { claim: "Owner wants to list", correct: "Correction requested", remove: "Removal requested" } as const;

/** Owner claims, corrects or asks to remove a directory listing. Removal waits for the admin to confirm it is really the owner. */
export async function POST(req: Request) {
  return handle(async () => {
    const parsed = ownerRequestSchema.safeParse(await readJson(req));
    if (!parsed.success) return bad("Please check the highlighted fields.", 422, { errors: parsed.error.flatten().fieldErrors });
    const o = parsed.data;
    if (o.company) return Response.json({ ok: true });
    const info = await getListingForAlert(o.listing);
    if (!info) return bad("We couldn't find that listing. Please WhatsApp us.", 404);
    await createOwnerRequest(o, info.name);
    const origin = originOf(req);
    after(() =>
      notifyAdminNote(
        `${SUBJECT[o.kind]} · ${info.name}`,
        [`${o.name} · ${o.phone}`, o.message && `Message: ${o.message}`, o.kind === "remove" && "Still showing. Call them back on the number on the farm's own listing to check it's really the owner, then press Hide in Admin → Directory.", `\n${origin}/admin/leads`].filter(Boolean).join("\n"),
      ),
    );
    return Response.json({ ok: true });
  });
}
