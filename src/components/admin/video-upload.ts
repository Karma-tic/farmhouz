"use client";

/** Largest video the upload route accepts (Vercel's request body limit is about 4.5 MB). */
export const MAX_VIDEO_BYTES = 4 * 1024 * 1024;
const VIDEO_TYPES = ["video/mp4", "video/webm"];

/** Uploads an MP4 or WebM video as it is (no conversion in the browser) through the admin upload route. */
export async function uploadVideo(file: File): Promise<string> {
  const type = file.type || (/\.webm$/i.test(file.name) ? "video/webm" : /\.(mp4|m4v)$/i.test(file.name) ? "video/mp4" : "");
  if (!VIDEO_TYPES.includes(type)) throw new Error("Use an MP4 or WebM video.");
  if (file.size > MAX_VIDEO_BYTES) throw new Error("That video is too large (max 4 MB). Trim or compress it first.");
  const fd = new FormData();
  fd.append("file", file.type === type ? file : new File([file], file.name, { type }));
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string };
  if (!res.ok || !json.url) throw new Error(json.error ?? (res.status === 413 ? "That video is too large to upload (max 4 MB)." : "Upload failed. Please try again."));
  return json.url;
}
