"use client";

import { Play } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import type { GalleryPhoto } from "@/content/types";

const Lightbox = dynamic(() => import("@/components/sections/GalleryLightbox"), { ssr: false });

export type ListingGalleryPhoto = { src: string; alt: string };
export type ListingGalleryVideo = { src: string; poster: string; alt: string };

/**
 * More photos of a directory listing, shared by the owner, and optionally a short video
 * shown first. Tiles keep the portrait shape phone photos come in, and open the same
 * full-screen viewer partner farmhouses use.
 */
export function ListingGallery({ name, photos, video }: { name: string; photos: ListingGalleryPhoto[]; video?: ListingGalleryVideo | null }) {
  const [index, setIndex] = useState<number | null>(null);
  const hasVideo = Boolean(video?.src && video?.poster);
  if (!photos.length && !hasVideo) return null;
  const list: GalleryPhoto[] = [
    ...(hasVideo && video ? [{ src: video.poster, alt: video.alt || "Video of " + name, category: "Stays" as const, ratio: 0.75, video: video.src }] : []),
    ...photos.map((p, i) => ({ src: p.src, alt: p.alt || name + ", photo " + (i + 1), category: "Stays" as const, ratio: 0.75 })),
  ];
  const open = (i: number) => {
    setIndex(i);
    setScrollLocked(true);
  };
  const tile =
    "group relative block aspect-[3/4] w-full overflow-hidden rounded-[calc(var(--radius-card)*0.75)] bg-line shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage";
  return (
    <section data-daylight="0.5" aria-labelledby="listing-gallery" className="mt-16">
      <h2 id="listing-gallery" className="display display-md mb-2">
        {hasVideo ? "Photos and video" : "More photos"}
      </h2>
      <p className="mb-5 text-sm text-muted">
        {hasVideo ? "Shared by the owner. Tap a photo to see it full size, or the video to play it." : "Shared by the owner. Tap a photo to see it full size."}
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {list.map((p, i) => {
          const isVideo = Boolean(p.video);
          const photoNo = hasVideo ? i : i + 1;
          return (
            <li key={p.src + "-" + i}>
              <button
                type="button"
                onClick={() => open(i)}
                className={tile}
                aria-label={isVideo ? "Play video: " + p.alt : "Open photo " + photoNo + " of " + photos.length + ": " + p.alt}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1024px) 16rem, (min-width: 640px) 30vw, 46vw"
                  className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
                />
                {isVideo && (
                  <>
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night/55 via-transparent to-transparent" />
                    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-14 items-center justify-center rounded-full bg-cream/90 text-ink shadow-lift backdrop-blur transition-transform duration-300 group-hover:scale-110 md:size-16">
                        <Play className="ml-0.5 size-6 fill-current md:size-7" strokeWidth={1.5} />
                      </span>
                    </span>
                    <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 rounded-full bg-night/70 px-2.5 py-1 text-xs font-medium text-cream backdrop-blur">
                      Video
                    </span>
                  </>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {index !== null && <Lightbox list={list} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />}
    </section>
  );
}
