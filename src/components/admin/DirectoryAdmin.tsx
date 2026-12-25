"use client";

import { ArrowLeft, ArrowRight, ExternalLink, ImagePlus, Loader2, Pencil, Plus, Trash2, Video } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, fieldBase } from "@/components/enquiry/EnquiryForm";
import { cities, defaultCity } from "@/content/cities";
import { slugify } from "@/lib/farms/schema";
import { listingPhoto } from "@/lib/listings/photos";
import { LISTING_STATUSES, MAX_GALLERY_PHOTOS, type ListingData } from "@/lib/listings/schema";
import { uploadPhoto } from "./photo-upload";
import { uploadVideo } from "./video-upload";
import { cn } from "@/lib/utils";
import { AdminShell } from "./AdminShell";
import { adminFetch, useAdminData } from "./useAdmin";

type Row = ListingData & { requests: number; ownerRequests: number; removalRequests: number; updatedAt: string };
const AREAS = cities.flatMap((c) => c.areas.map((a) => ({ ...a, city: c.slug })));
const areaName = (s: string) => AREAS.find((a) => a.slug === s)?.name ?? s;

const blank = (): ListingData => ({
  slug: "",
  name: "",
  city: defaultCity,
  area: AREAS.find((a) => a.city === defaultCity)?.slug ?? "",
  locality: "",
  about: "",
  facts: [],
  guests: "",
  pool: null,
  overnight: null,
  events: null,
  photo: null,
  gallery: [],
  price: "",
  video: null,
  status: "unclaimed",
  published: true,
  partnerSlug: "",
  private: { contactName: "", contactPhone: "", contactNote: "", sources: [], notes: "" },
});

const tri = (v: boolean | null) => (v == null ? "" : v ? "yes" : "no");
const fromTri = (s: string) => (s === "" ? null : s === "yes");

/** Directory: farmhouses listed from public facts before the owner signs up. */
export function DirectoryAdmin() {
  const { data, needsLogin, reload, error } = useAdminData<{ listings: Row[] }>("/api/admin/listings", 0);
  const [edit, setEdit] = useState<{ l: ListingData; prev?: string } | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const save = async (l: ListingData, prev?: string) => {
    setBusy(true);
    setMsg("");
    try {
      await adminFetch("/api/admin/listings", { method: "POST", body: JSON.stringify({ listings: [l], previousSlug: prev }) });
      setEdit(null);
      setMsg(`${l.name} saved.`);
      await reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Couldn't save");
    } finally {
      setBusy(false);
    }
  };
  const quick = (r: Row, patch: Partial<ListingData>) => {
    const { requests: _r, ownerRequests: _o, removalRequests: _x, updatedAt: _u, ...l } = r;
    void _r;
    void _o;
    void _x;
    void _u;
    return save({ ...l, ...patch }, l.slug);
  };
  const remove = async (r: Row) => {
    if (!window.confirm(`Delete ${r.name} for good? Hiding it is usually better.`)) return;
    await adminFetch(`/api/admin/listings?slug=${encodeURIComponent(r.slug)}`, { method: "DELETE" });
    await reload();
  };

  const rows = data?.listings ?? [];
  const live = rows.filter((r) => r.published && r.status !== "removed").length;

  return (
    <AdminShell needsLogin={needsLogin} onLogin={reload}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display display-md mb-2">Directory</h1>
          <p className="max-w-[70ch] text-muted">
            Farmhouses listed from public facts, before the owner signs up. Public at /farmhouses{data ? ` · ${live} showing, ${rows.length} in total` : ""}. Only names, areas and public facts — no copied photos or invented prices.
          </p>
        </div>
        <Button onClick={() => setEdit({ l: blank() })}>
          <Plus /> Add listing
        </Button>
      </div>
      {error && <p className="mb-4 text-terra">{error}</p>}
      {msg && (
        <p role="status" className="mb-4 text-sm text-sage">
          {msg}
        </p>
      )}

      {edit && <Editor initial={edit.l} prev={edit.prev} busy={busy} onCancel={() => setEdit(null)} onSave={save} />}

      {!data ? (
        <p className="text-muted">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center text-muted">No listings yet.</p>
      ) : (
        <ul className="grid gap-3">
          {rows.map((r) => {
            const hidden = !r.published || r.status === "removed";
            return (
              <li key={r.slug} className={cn("flex flex-col gap-3 rounded-[var(--radius-card)] border border-line bg-card p-4 md:flex-row md:items-center", hidden && "opacity-60")}>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {r.name}{" "}
                    <span className={cn("ml-1 rounded-full px-2 py-0.5 text-xs", r.status === "partnered" ? "bg-sage text-cream" : r.status === "removed" ? "bg-terra/15 text-terra" : "bg-ink/5 text-muted")}>{r.status}</span>
                    {!r.published && r.status !== "removed" && <span className="ml-1 rounded-full bg-ink/5 px-2 py-0.5 text-xs text-muted">hidden</span>}
                    {r.photo && <span className="ml-1 rounded-full bg-sage/15 px-2 py-0.5 text-xs text-sage">own photo</span>}
                  </p>
                  <p className="text-sm text-muted">
                    {areaName(r.area)}
                    {r.locality && ` · ${r.locality}`} · {r.requests} guest request{r.requests === 1 ? "" : "s"}
                    {r.ownerRequests > 0 && ` · ${r.ownerRequests} owner message${r.ownerRequests === 1 ? "" : "s"}`}
                    {r.private.contactPhone && ` · ${r.private.contactPhone}`}
                  </p>
                  {r.removalRequests > 0 && !hidden && (
                    <p className="mt-1 text-sm font-medium text-terra">Removal requested — call to check it&apos;s really the owner (see Owner leads), then press Hide.</p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {!hidden && (
                    <Button asChild size="sm" variant="outline" className="text-ink">
                      <a href={`/farmhouses/${r.slug}`} target="_blank" rel="noopener noreferrer">
                        <ExternalLink /> View
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="text-ink" onClick={() => {
                      const { requests: _r, ownerRequests: _o, removalRequests: _x, updatedAt: _u, ...l } = r;
                      void _r;
                      void _o;
                      void _x;
                      void _u;
                      setEdit({ l: { ...l, gallery: l.gallery ?? [], price: l.price ?? "", video: l.video ?? null }, prev: r.slug });
                    }}>
                    <Pencil /> Edit
                  </Button>
                  {hidden ? (
                    <Button size="sm" variant="outline" className="text-ink" disabled={busy} onClick={() => quick(r, { published: true, status: r.status === "removed" ? "unclaimed" : r.status })}>
                      Show
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" className="text-ink" disabled={busy} onClick={() => quick(r, { published: false })}>
                      Hide
                    </Button>
                  )}
                  {r.status === "unclaimed" && (
                    <Button size="sm" variant="sage" disabled={busy} onClick={() => quick(r, { status: "partnered" })}>
                      Mark partnered
                    </Button>
                  )}
                  <Button size="sm" variant="outline" className="text-terra" onClick={() => remove(r)} aria-label={`Delete ${r.name}`}>
                    <Trash2 />
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </AdminShell>
  );
}

function Editor({ initial, prev, busy, onCancel, onSave }: { initial: ListingData; prev?: string; busy: boolean; onCancel: () => void; onSave: (l: ListingData, prev?: string) => void }) {
  const [l, setL] = useState<ListingData>(initial);
  const [slugEdited, setSlugEdited] = useState(Boolean(prev));
  const set = (patch: Partial<ListingData>) => setL((x) => ({ ...x, ...patch }));
  const setP = (patch: Partial<ListingData["private"]>) => setL((x) => ({ ...x, private: { ...x.private, ...patch } }));
  const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
  const valid = l.name.trim().length >= 2 && l.slug.length >= 3;

  return (
    <form
      className="mb-8 grid gap-5 rounded-[28px] border border-sage bg-card p-6 md:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSave(l, prev);
      }}
    >
      <p className="display text-[1.6rem] md:col-span-2">{prev ? `Edit ${initial.name}` : "Add a listing"}</p>
      <Field label="Farmhouse name" id="d-name">
        <input id="d-name" className={fieldBase} value={l.name} onChange={(e) => set({ name: e.target.value, ...(slugEdited ? {} : { slug: slugify(`${e.target.value} ${l.area}`) }) })} required />
      </Field>
      <Field label="Link" id="d-slug" hint={`farmhouze.in/farmhouses/${l.slug || "…"}`}>
        <input
          id="d-slug"
          className={cn(fieldBase, "font-mono")}
          value={l.slug}
          onChange={(e) => {
            setSlugEdited(true);
            set({ slug: slugify(e.target.value) });
          }}
        />
      </Field>
      <Field label="Area" id="d-area">
        <select id="d-area" className={fieldBase} value={l.area} onChange={(e) => set({ area: e.target.value, city: AREAS.find((a) => a.slug === e.target.value)?.city ?? defaultCity })}>
          {AREAS.map((a) => (
            <option key={a.slug} value={a.slug}>
              {a.name}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Locality (area-level, no address)" id="d-loc">
        <input id="d-loc" className={fieldBase} value={l.locality} placeholder="e.g. Near Kerwa Dam" onChange={(e) => set({ locality: e.target.value })} />
      </Field>
      <Field label="Guests (as listed)" id="d-guests">
        <input id="d-guests" className={fieldBase} value={l.guests} placeholder="e.g. Up to 100 guests for events" onChange={(e) => set({ guests: e.target.value })} />
      </Field>
      <div className="grid grid-cols-3 gap-3">
        {(
          [
            ["pool", "Pool"],
            ["overnight", "Night stays"],
            ["events", "Events"],
          ] as const
        ).map(([k, label]) => (
          <Field key={k} label={label} id={`d-${k}`}>
            <select id={`d-${k}`} className={fieldBase} value={tri(l[k])} onChange={(e) => set({ [k]: fromTri(e.target.value) } as Partial<ListingData>)}>
              <option value="">Unknown</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
          </Field>
        ))}
      </div>
      <Field label="About (1–3 sentences, factual)" id="d-about" className="md:col-span-2">
        <textarea id="d-about" rows={3} className={cn(fieldBase, "min-h-24 py-3")} value={l.about} onChange={(e) => set({ about: e.target.value })} />
      </Field>
      <Field label="Facts (one per line, as listed publicly)" id="d-facts" className="md:col-span-2">
        <textarea id="d-facts" rows={3} className={cn(fieldBase, "min-h-24 py-3")} value={l.facts.join("\n")} onChange={(e) => set({ facts: lines(e.target.value).slice(0, 8) })} />
      </Field>
      <Field label="Price (as shared by the owner, optional)" id="d-price" hint="Leave empty if the owner hasn't shared a price." className="md:col-span-2">
        <input id="d-price" className={fieldBase} value={l.price ?? ""} maxLength={160} placeholder="e.g. ₹12,000 for the complete place, for 24 hours" onChange={(e) => set({ price: e.target.value })} />
      </Field>
      <PhotoField l={l} onChange={(photo) => set({ photo })} />
      <GalleryField l={l} onChange={(gallery) => set({ gallery })} />
      <VideoField l={l} onChange={(video) => set({ video })} />
      <Field label="Status" id="d-status">
        <select id="d-status" className={fieldBase} value={l.status} onChange={(e) => set({ status: e.target.value as ListingData["status"] })}>
          {LISTING_STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      <label className="flex min-h-11 items-center gap-3 self-end">
        <input type="checkbox" checked={l.published} onChange={(e) => set({ published: e.target.checked })} /> Show on the site
      </label>

      <p className="eyebrow mt-2 text-sage md:col-span-2">Private — admin and alerts only</p>
      <Field label="Contact name" id="d-cn">
        <input id="d-cn" className={fieldBase} value={l.private.contactName} onChange={(e) => setP({ contactName: e.target.value })} />
      </Field>
      <Field label="Public business phone" id="d-cp">
        <input id="d-cp" className={cn(fieldBase, "font-mono")} value={l.private.contactPhone} onChange={(e) => setP({ contactPhone: e.target.value })} />
      </Field>
      <Field label="Where the contact is from" id="d-cnote" className="md:col-span-2">
        <input id="d-cnote" className={fieldBase} value={l.private.contactNote} placeholder="e.g. Google Maps listing" onChange={(e) => setP({ contactNote: e.target.value })} />
      </Field>
      <Field label="Source links (one per line)" id="d-src" className="md:col-span-2">
        <textarea id="d-src" rows={2} className={cn(fieldBase, "min-h-20 py-3 font-mono text-sm")} value={l.private.sources.join("\n")} onChange={(e) => setP({ sources: lines(e.target.value).slice(0, 10) })} />
      </Field>
      <Field label="Notes" id="d-notes" className="md:col-span-2">
        <textarea id="d-notes" rows={2} className={cn(fieldBase, "min-h-20 py-3")} value={l.private.notes} onChange={(e) => setP({ notes: e.target.value })} />
      </Field>
      <div className="flex gap-3 md:col-span-2">
        <Button type="submit" disabled={!valid || busy}>
          {busy ? "Saving…" : "Save"}
        </Button>
        <Button type="button" variant="outline" className="text-ink" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

function PhotoField({ l, onChange }: { l: ListingData; onChange: (photo: ListingData["photo"]) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const shown = listingPhoto(l);
  return (
    <div className="flex flex-col gap-3 md:col-span-2">
      <p className="eyebrow text-muted">Photo</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="relative aspect-[16/10] w-48 overflow-hidden rounded-2xl bg-line">
          <Image src={shown.src} alt="" fill sizes="12rem" className="object-cover" />
        </div>
        <div className="flex max-w-[44ch] flex-col gap-2 text-sm">
          <p className="text-muted">
            {shown.representative
              ? "Showing a stock photo labelled “Representative photo”. Upload the farm’s own photo only if the owner gave it to you or you took it yourself."
              : "Showing the farm’s own photo (no label)."}
          </p>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line px-4 font-medium hover:border-sage">
              {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" strokeWidth={1.5} />}
              {busy ? "Uploading…" : shown.representative ? "Upload owner's photo" : "Replace photo"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={busy}
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  setBusy(true);
                  setErr("");
                  try {
                    onChange({ src: await uploadPhoto(f), alt: l.name });
                  } catch (x) {
                    setErr(x instanceof Error ? x.message : "Upload failed");
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </label>
            {!shown.representative && (
              <Button type="button" size="sm" variant="outline" className="text-ink" onClick={() => onChange(null)}>
                Use stock photo instead
              </Button>
            )}
          </div>
          {err && <p className="text-terra">{err}</p>}
        </div>
      </div>
    </div>
  );
}

function GalleryField({ l, onChange }: { l: ListingData; onChange: (gallery: ListingData["gallery"]) => void }) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [err, setErr] = useState("");
  const gallery = l.gallery ?? [];

  const update = (i: number, patch: Partial<ListingData["gallery"][number]>) => onChange(gallery.map((g, n) => (n === i ? { ...g, ...patch } : g)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= gallery.length) return;
    const next = [...gallery];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const add = async (files: File[]) => {
    const room = MAX_GALLERY_PHOTOS - gallery.length;
    if (room <= 0) {
      setErr("Up to " + MAX_GALLERY_PHOTOS + " gallery photos. Remove one to add another.");
      return;
    }
    const todo = files.slice(0, room);
    setBusy(true);
    setErr("");
    const added: ListingData["gallery"] = [];
    const failed: string[] = [];
    for (const [n, f] of todo.entries()) {
      setProgress("Uploading " + (n + 1) + " of " + todo.length + "…");
      try {
        added.push({ src: await uploadPhoto(f), alt: "" });
      } catch (x) {
        failed.push(f.name + ": " + (x instanceof Error ? x.message : "Upload failed"));
      }
    }
    if (added.length) onChange([...gallery, ...added]);
    const skipped = files.length - todo.length;
    setErr([failed.length ? "Couldn't upload " + failed.join("; ") : "", skipped > 0 ? skipped + " photo" + (skipped === 1 ? "" : "s") + " skipped: up to " + MAX_GALLERY_PHOTOS + " gallery photos." : ""].filter(Boolean).join(" "));
    setProgress("");
    setBusy(false);
  };

  return (
    <div className="flex flex-col gap-3 md:col-span-2">
      <p className="eyebrow text-muted">
        More photos (gallery) · {gallery.length} of {MAX_GALLERY_PHOTOS}
      </p>
      <p className="max-w-[70ch] text-sm text-muted">
        Shown below the details on the listing page, in this order. Only the farm&apos;s own photos, shared by the owner or taken on our visit. Add a short description of each photo for people who can&apos;t see it.
      </p>
      {gallery.length > 0 && (
        <ol className="grid gap-3 sm:grid-cols-2">
          {gallery.map((g, i) => (
            <li key={g.src + "-" + i} className="flex gap-3 rounded-2xl border border-line p-3">
              <div className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden rounded-xl bg-line">
                <Image src={g.src} alt="" fill sizes="5rem" className="object-cover" />
                <span className="absolute left-1 top-1 rounded-full bg-ink/70 px-1.5 text-[0.7rem] text-cream">{i + 1}</span>
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <label className="text-xs text-muted" htmlFor={"d-gal-alt-" + i}>
                  Description (alt text)
                </label>
                <input
                  id={"d-gal-alt-" + i}
                  className={cn(fieldBase, "min-h-10 text-sm")}
                  value={g.alt}
                  maxLength={200}
                  placeholder={"e.g. Living room at " + (l.name || "the farmhouse")}
                  onChange={(e) => update(i, { alt: e.target.value })}
                />
                <div className="flex flex-wrap gap-1.5">
                  <Button type="button" size="sm" variant="outline" className="text-ink" disabled={i === 0 || busy} onClick={() => move(i, -1)} aria-label={"Move photo " + (i + 1) + " earlier"}>
                    <ArrowLeft />
                  </Button>
                  <Button type="button" size="sm" variant="outline" className="text-ink" disabled={i === gallery.length - 1 || busy} onClick={() => move(i, 1)} aria-label={"Move photo " + (i + 1) + " later"}>
                    <ArrowRight />
                  </Button>
                  <Button type="button" size="sm" variant="outline" className="text-terra" disabled={busy} onClick={() => onChange(gallery.filter((_, n) => n !== i))} aria-label={"Remove photo " + (i + 1)}>
                    <Trash2 />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-wrap gap-2">
        <label className={cn("inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line px-4 font-medium hover:border-sage", (busy || gallery.length >= MAX_GALLERY_PHOTOS) && "pointer-events-none opacity-60")}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" strokeWidth={1.5} />}
          {busy ? progress || "Uploading…" : "Add photos"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={busy || gallery.length >= MAX_GALLERY_PHOTOS}
            onChange={async (e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = "";
              if (files.length) await add(files);
            }}
          />
        </label>
      </div>
      {err && (
        <p role="alert" className="text-terra">
          {err}
        </p>
      )}
    </div>
  );
}

function VideoField({ l, onChange }: { l: ListingData; onChange: (video: ListingData["video"]) => void }) {
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const video = l.video ?? null;

  const pickVideo = async (f: File) => {
    setBusy("video");
    setErr("");
    try {
      const src = await uploadVideo(f);
      onChange({ src, poster: video?.poster ?? "", alt: video?.alt ?? "" });
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Upload failed");
    } finally {
      setBusy("");
    }
  };
  const pickPoster = async (f: File) => {
    if (!video) return;
    setBusy("poster");
    setErr("");
    try {
      onChange({ ...video, poster: await uploadPhoto(f) });
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Upload failed");
    } finally {
      setBusy("");
    }
  };

  const fileLabel = (text: string, busyText: string, accept: string, icon: React.ReactNode, onFile: (f: File) => Promise<void>, disabled = false) => (
    <label className={cn("inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border border-line px-4 font-medium hover:border-sage", (busy || disabled) && "pointer-events-none opacity-60")}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : icon}
      {busy ? busyText : text}
      <input
        type="file"
        accept={accept}
        className="sr-only"
        disabled={Boolean(busy) || disabled}
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) await onFile(f);
        }}
      />
    </label>
  );

  return (
    <div className="flex flex-col gap-3 md:col-span-2">
      <p className="eyebrow text-muted">Video (optional)</p>
      <p className="max-w-[70ch] text-sm text-muted">
        Shown first in the &quot;Photos and video&quot; block on the listing page. MP4 or WebM, up to 4 MB. It also needs a poster photo, the still shown before it plays.
      </p>
      {video && (
        <div className="flex flex-wrap gap-4 rounded-2xl border border-line p-3">
          <div className="flex flex-col gap-2">
            <span className="text-xs text-muted">Video</span>
            <video src={video.src} poster={video.poster || undefined} controls playsInline preload="metadata" className="aspect-[3/4] w-32 rounded-xl bg-night object-contain" aria-label="Current video" />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-xs text-muted">Poster</span>
            <div className="relative aspect-[3/4] w-32 overflow-hidden rounded-xl bg-line">
              {video.poster ? <Image src={video.poster} alt="" fill sizes="8rem" className="object-cover" /> : <span className="flex h-full items-center justify-center p-2 text-center text-xs text-muted">No poster yet</span>}
            </div>
          </div>
          <div className="flex min-w-[16rem] flex-1 flex-col gap-2">
            <label className="text-xs text-muted" htmlFor="d-video-alt">
              Description (for people who can&apos;t see it)
            </label>
            <input
              id="d-video-alt"
              className={cn(fieldBase, "min-h-10 text-sm")}
              value={video.alt}
              maxLength={200}
              placeholder={"e.g. Terrace and garden at " + (l.name || "the farmhouse")}
              onChange={(e) => onChange({ ...video, alt: e.target.value })}
            />
            {!video.poster && <p className="text-sm text-terra">Add a poster photo, otherwise the video won&apos;t be shown.</p>}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {fileLabel(video ? "Replace video" : "Add video", busy === "video" ? "Uploading video…" : "Uploading…", "video/mp4,video/webm,.mp4,.webm", <Video className="size-4" strokeWidth={1.5} />, pickVideo)}
        {video && fileLabel(video.poster ? "Replace poster" : "Add poster", busy === "poster" ? "Uploading poster…" : "Uploading…", "image/*", <ImagePlus className="size-4" strokeWidth={1.5} />, pickPoster)}
        {video && (
          <Button type="button" size="sm" variant="outline" className="text-terra" disabled={Boolean(busy)} onClick={() => onChange(null)}>
            <Trash2 /> Remove video
          </Button>
        )}
      </div>
      {err && (
        <p role="alert" className="text-terra">
          {err}
        </p>
      )}
    </div>
  );
}

