"use client";

import { ArrowDown, MapPin, MessageCircle } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { handleHashLink } from "@/components/chrome/scrollLink";
import { Button } from "@/components/ui/button";
import { useFarms } from "@/lib/farms/client";
import { defaultWhatsappText, site, whatsappLink } from "@/content/site";
import { mq } from "@/lib/motion/gsap";
import { useMagnetic } from "@/lib/motion/useMagnetic";
import { liveCities, liveCityNames, multiCity } from "@/content/cities";

/**
 * Signature moment — the drone arrival, held on its landed frame. The hero is
 * shorter than the screen so the listed farmhouses start right below it, which
 * leaves no scroll distance for the old pinned, scroll-scrubbed frame sequence;
 * desktop shows the final (landed) frame as a still. Mobile keeps its short
 * silent loop over the poster; reduced motion keeps the still poster.
 */
export function Hero({ listedCount = 0 }: { listedCount?: number }) {
  const { farms: published } = useFarms();
  // Pre-launch the homepage lists the directory right below the hero; without listings, go to the directory page.
  const seeFarmsHref = listedCount > 0 ? "/#directory" : "/farmhouses";
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPlaying, setVideoPlaying] = useState(false);
  useMagnetic(ctaRef, 6);

  // Art-directed LCP image: the landed poster on desktop, vertical poster on mobile
  const common = { alt: site.hero.poster.alt, sizes: "100vw", fetchPriority: "high", loading: "eager" } as const;
  const { props: mobileImg } = getImageProps({ ...common, src: "/media/hero-mobile-poster-farmhouse-fhd.webp", width: 900, height: 1600, quality: 80 });
  const { props: { srcSet: desktopSet, ...desktopImg } } = getImageProps({ ...common, src: site.hero.poster.src, width: 1920, height: 1080, quality: 80 });

  /* ---------------------------------------------- mobile video (lazy) */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !matchMedia(mq.mobile).matches) return;
    // start after the page has settled so the poster stays the LCP and the main thread is free
    const start = () => {
      // WebM (VP9) where supported, H.264 MP4 everywhere else (iOS Safari)
      v.src = v.canPlayType('video/webm; codecs="vp9"') ? site.hero.mobileVideo.replace(/\.mp4$/, ".webm") : site.hero.mobileVideo;
      v.load();
      v.play().catch(() => {});
    };
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 1200));
    const kick = () => idle(start);
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });
  }, []);

  return (
    <section id="top" data-daylight="0.02" aria-labelledby="hero-title" className="relative h-[clamp(460px,68svh,640px)] overflow-hidden md:h-[clamp(480px,66svh,660px)]">
      {/* LCP image: renders before any JavaScript */}
      <picture className="absolute inset-0">
        <source media="(max-width: 767px)" srcSet={mobileImg.srcSet} sizes="100vw" />
        <source media="(min-width: 768px)" srcSet={desktopSet} sizes="100vw" />
        <img {...desktopImg} className="h-full w-full object-cover" alt={site.hero.poster.alt} />
      </picture>

      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700 md:hidden motion-reduce:hidden"
        style={{ opacity: videoPlaying ? 1 : 0 }}
        onPlaying={() => setVideoPlaying(true)}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      />

      {/* scrims keep the headline and the small line above it readable over the pale sky and white walls */}
      <div aria-hidden="true" className="hero-scrim absolute inset-0" />
      <div aria-hidden="true" className="hero-scrim-top absolute inset-x-0 top-0 h-40" />

      <div className="theme-night absolute inset-x-0 bottom-0 pb-8 md:pb-12">
        <div className="container-x">
          <p style={{ "--i": 3 } as React.CSSProperties} className="hero-fade eyebrow mb-4 flex items-start gap-2 text-moon [text-shadow:0_1px_10px_rgb(20_19_15/0.7)] md:mb-5">
            <MapPin className="mt-[0.1em] size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {site.launched
              ? `${liveCityNames} · ${published.length} handpicked farmhouses · availability checked for you`
              : listedCount > 0
                ? `${liveCityNames} · ${listedCount} farmhouses listed · availability checked with the owner`
                : `${liveCityNames} · launching soon · availability checked with the owner`}
          </p>
          <h1 id="hero-title" className="display display-xl hero-title-short max-w-[14ch] text-moon [text-shadow:0_2px_18px_rgb(20_19_15/0.55)]">
            {site.hero.headline.map((l, i) => (
              <span key={i} className="block overflow-hidden pb-[0.22em]">
                <span className={i === 1 ? "hero-line italic-soft block" : "hero-line block"} style={{ "--i": i } as React.CSSProperties}>
                  {l}
                </span>
              </span>
            ))}
          </h1>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="hero-fade" style={{ "--i": 4 } as React.CSSProperties}>
              {site.launched ? (
                <Link ref={ctaRef} href="/#book" onClick={(e) => handleHashLink(e, "/#book")} data-cursor="Book">
                  Check availability
                </Link>
              ) : (
                <Link ref={ctaRef} href={seeFarmsHref} onClick={(e) => handleHashLink(e, seeFarmsHref)} data-cursor="View">
                  See farmhouses <ArrowDown />
                </Link>
              )}
            </Button>
            {site.launched && (
              <Button asChild size="lg" variant="outline" className="hero-fade text-moon" style={{ "--i": 5 } as React.CSSProperties}>
                <a href={whatsappLink(defaultWhatsappText)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> WhatsApp us
                </a>
              </Button>
            )}
          </div>
          {multiCity && (
            <nav aria-label="Choose your city" className="hero-fade mt-6 flex flex-wrap items-center gap-2" style={{ "--i": 6 } as React.CSSProperties}>
              <span className="eyebrow mr-1 text-moon/80">Pick your city</span>
              {liveCities.map((c) => (
                <Link key={c.slug} href={`/${c.slug}/farmhouses`} className="inline-flex min-h-10 items-center rounded-full border border-moon/40 px-4 text-sm text-moon hover:border-moon hover:bg-moon/10">
                  {c.name}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
