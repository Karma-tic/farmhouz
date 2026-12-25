import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";
import { bad } from "@/lib/api";
import { isAdmin, unauthorized } from "@/lib/admin-auth";

const MAX = 4 * 1024 * 1024; // photos are resized in the browser first, so this is generous
const TYPES = ["image/webp", "image/jpeg", "image/png", "image/avif"];
// videos: MP4 or WebM, up to 4 MB so the request stays under Vercel's ~4.5 MB body limit
const MAX_VIDEO = 4 * 1024 * 1024;
const VIDEO_EXT: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm" };

/** The file's own signature, so a renamed or mislabelled file isn't stored as a video. */
function looksLikeVideo(bytes: Uint8Array, type: string) {
  if (type === "video/mp4") return bytes.length > 12 && String.fromCharCode(...bytes.slice(4, 8)) === "ftyp";
  if (type === "video/webm") return bytes.length > 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
  return false;
}

/**
 * Admin photo and video upload. Stored in Vercel Blob (free tier) when connected;
 * during local development it falls back to public/uploads.
 */
export async function POST(req: Request) {
  if (!(await isAdmin())) return unauthorized();
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return bad("No photo received", 400);
  const isVideo = file.type in VIDEO_EXT;
  if (!isVideo && !TYPES.includes(file.type)) return bad("Use a JPG, PNG or WebP photo, or an MP4 or WebM video", 415);
  if (isVideo) {
    if (file.size > MAX_VIDEO) return bad("That video is too large (max 4 MB). Trim or compress it first.", 413);
    if (!looksLikeVideo(new Uint8Array(await file.slice(0, 16).arrayBuffer()), file.type)) return bad("That file isn't a valid MP4 or WebM video", 415);
  }
  if (!isVideo && file.size > MAX) return bad("That photo is too large (max 4 MB after resizing)", 413);
  const ext = isVideo ? VIDEO_EXT[file.type] : file.type.split("/")[1];
  const name = `farms/${randomUUID()}.${ext}`;

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(name, file, { access: "public", contentType: file.type, cacheControlMaxAge: 31536000 });
    return Response.json({ ok: true, url: blob.url });
  }
  if (!process.env.VERCEL) {
    const dir = path.join(process.cwd(), "public/uploads/farms");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(process.cwd(), "public/uploads", name), Buffer.from(await file.arrayBuffer()));
    return Response.json({ ok: true, url: `/uploads/${name}` });
  }
  return bad("Photo storage isn't connected yet (Vercel → Storage → Blob).", 503);
}
