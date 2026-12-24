"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useState } from "react";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import type { GalleryPhoto } from "@/content/types";

const Lightbox = dynamic(() => import("@/components/sections/GalleryLightbox"), { ssr: false });

export type ListingGalleryPhoto = { src: string; alt: string };

/**
 * More photos of a directory listing, shared by the owner. Tiles keep the portrait
 * shape phone photos come in, and open the same full-screen viewer partner farmhouses use.
 */
export function ListingGallery({ name, photos }: { name: string; photos: ListingGalleryPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  if (!photos.length) return null;
  const list: GalleryPhoto[] = photos.map((p, i) => ({ src: p.src, alt: p.alt || name + ", photo " + (i + 1), category: "Stays", ratio: 0.75 }));
  return (
    <section data-daylight="0.5" aria-labelledby="listing-gallery" className="mt-16">
      <h2 id="listing-gallery" className="display display-md mb-2">
        More photos
      </h2>
      <p className="mb-5 text-sm text-muted">Shared by the owner. Tap a photo to see it full size.</p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {list.map((p, i) => (
          <li key={p.src + "-" + i}>
            <button
              type="button"
              onClick={() => {
                setIndex(i);
                setScrollLocked(true);
              }}
              className="group relative block aspect-[3/4] w-full overflow-hidden rounded-[calc(var(--radius-card)*0.75)] bg-line shadow-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sage"
              aria-label={"Open photo " + (i + 1) + " of " + list.length + ": " + p.alt}
            >
              <Image
                src={p.src}
                alt={p.alt}
                fill
                loading="lazy"
                sizes="(min-width: 1024px) 16rem, (min-width: 640px) 30vw, 46vw"
                className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>
      {index !== null && <Lightbox list={list} index={index} onIndex={setIndex} onClose={() => setIndex(null)} />}
    </section>
  );
}
