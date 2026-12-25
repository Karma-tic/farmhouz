import { ArrowLeft, Car, Check, HelpCircle, Info, MapPin } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AvailabilityForm } from "@/components/listings/AvailabilityForm";
import { ListingCard, RepresentativeTag, StatusBadge } from "@/components/listings/ListingCard";
import { OwnerRequestForm } from "@/components/listings/OwnerRequestForm";
import { Footer } from "@/components/sections/Footer";
import { getArea, getCity, multiCity } from "@/content/cities";
import { site } from "@/content/site";
import { listingPhoto } from "@/lib/listings/photos";
import { listingHasPrice, listingPriceLine, listingShareNote } from "@/lib/listings/details";
import { ListingGallery } from "@/components/listings/ListingGallery";
import { getListing, getListings } from "@/lib/listings/server";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

export async function generateStaticParams() {
  const all = await getListings();
  // at least one entry so the route can prerender before any listing exists
  return all.length ? all.map((l) => ({ slug: l.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: PageProps<"/farmhouses/[slug]">): Promise<Metadata> {
  const l = await getListing((await params).slug);
  if (!l) return { robots: { index: false } };
  const area = getArea(l.city, l.area);
  const cityName = getCity(l.city)?.name ?? "";
  const t = `${l.name}, ${area?.name ?? cityName} — farmhouse near ${cityName}`;
  const d =
    l.status === "partnered"
      ? `${l.name} in ${area?.name ?? cityName}, partnered with Farmhouze. Send a free request and we'll confirm your date with the owner.`
      : `${l.name} in ${area?.name ?? cityName}. Not yet partnered with Farmhouze — send a free request and we'll check your date with the owner.`;
  return { title: { absolute: `${t} · ${site.name}` }, description: d, alternates: { canonical: `/farmhouses/${l.slug}` }, openGraph: { title: t, description: d, url: `/farmhouses/${l.slug}` } };
}

const yesNo = (v: boolean | null, yes: string, no: string) => (v == null ? null : v ? yes : no);

export default async function ListingPage({ params }: PageProps<"/farmhouses/[slug]">) {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) notFound();
  const area = getArea(l.city, l.area);
  const city = getCity(l.city);
  const dirHref = multiCity ? `/${l.city}/farmhouses` : "/farmhouses";
  const nearby = (await getListings()).filter((o) => o.slug !== l.slug && o.area === l.area).slice(0, 3);
  const priceLine = listingPriceLine(l);
  const facts = [yesNo(l.pool, "Swimming pool", "No pool listed"), yesNo(l.overnight, "Overnight stays", "Day use only"), l.events ? "Hosts parties and events" : null, l.guests, ...l.facts, priceLine || null].filter(Boolean) as string[];
  const gallery = l.gallery ?? [];
  const unclaimed = l.status !== "partnered";
  const photo = listingPhoto(l);

  return (
    <>
      <main id="main" className="container-x max-w-5xl pb-16 pt-[calc(var(--header-h)+2rem)]">
        <Link href={`${dirHref}#${l.area}`} className="eyebrow mb-6 inline-flex min-h-11 items-center gap-2 text-muted hover:text-ink">
          <ArrowLeft className="size-4" strokeWidth={1.5} aria-hidden="true" /> All farmhouses{area ? ` in ${area.name}` : ""}
        </Link>

        <header data-daylight="0.25" className="mb-10 overflow-hidden rounded-[28px] border border-line bg-card">
          <figure className="relative m-0">
            <div className="relative aspect-[16/9] max-h-[440px] w-full overflow-hidden bg-line md:aspect-[21/9]">
              <Image src={photo.src} alt={photo.representative ? `Representative photo: ${photo.alt}` : photo.alt} fill preload sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
              {photo.representative && <RepresentativeTag className="absolute bottom-3 right-3" />}
            </div>
            {photo.representative && (
              <figcaption className="border-b border-line px-6 py-2.5 text-xs text-muted md:px-10">Representative photo, not this farmhouse. We&apos;ll add its real photos once the owner shares them.</figcaption>
            )}
          </figure>
          <div className="flex flex-col gap-4 p-6 md:p-10">
            <StatusBadge status={l.status} className="self-start" />
            <h1 className="display display-lg max-w-[20ch]">{l.name}</h1>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="size-4" strokeWidth={1.5} aria-hidden="true" />
                {[l.locality, area?.name, city?.name].filter(Boolean).join(", ")}
              </span>
              {area && (
                <span className="inline-flex items-center gap-1.5">
                  <Car className="size-4" strokeWidth={1.5} aria-hidden="true" />
                  about {area.driveTime} from {city?.centre.name}
                </span>
              )}
            </p>
            {l.about && <p className="max-w-[64ch] text-lg">{l.about}</p>}
          </div>
        </header>

        {unclaimed && (
          <div role="note" data-daylight="0.32" className="mb-10 flex gap-3 rounded-[var(--radius-card)] border border-wheat/60 bg-wheat/10 p-5">
            <Info className="mt-0.5 size-5 shrink-0 text-ink" strokeWidth={1.5} aria-hidden="true" />
            <p className="text-sm">
              <span className="font-medium">This farmhouse hasn&apos;t signed up with Farmhouze yet.</span> We list it so you can find farmhouses around {city?.name} in one place. Send a request and we&apos;ll contact the owner for you — we can&apos;t promise they&apos;ll say yes, and there&apos;s nothing to pay unless they confirm and you decide to book.
            </p>
          </div>
        )}

        <div data-daylight="0.42" className="grid gap-10 lg:grid-cols-[1fr_1.35fr]">
          <section aria-labelledby="facts">
            <h2 id="facts" className="display display-md mb-2">
              What we know
            </h2>
            <p className="mb-5 text-sm text-muted">{unclaimed ? "From what the farmhouse shares publicly. We'll confirm everything with the owner." : "Confirmed with the owner."}</p>
            {facts.length ? (
              <ul className="grid gap-2">
                {facts.map((f) => (
                  <li key={f} className="flex gap-3 rounded-2xl border border-line bg-card p-4">
                    <Check className="mt-0.5 size-5 shrink-0 text-sage" strokeWidth={1.5} aria-hidden="true" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex gap-3 rounded-2xl border border-dashed border-line p-4 text-muted">
                <HelpCircle className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                Ask us — we&apos;ll find out from the owner.
              </p>
            )}
            <p className="mt-5 text-sm text-muted">{listingShareNote(!photo.representative || gallery.length > 0, listingHasPrice(l))}</p>
          </section>

          <section id="request" aria-labelledby="ask" className="scroll-mt-[calc(var(--header-h)+1rem)] rounded-[28px] border border-line bg-card p-6 shadow-lift md:p-8">
            <p className="eyebrow mb-2 text-sage">Free · no payment</p>
            <h2 id="ask" className="display display-md mb-6">
              Ask us to check your date
            </h2>
            <AvailabilityForm listing={l.slug} name={l.name} />
          </section>
        </div>

        <ListingGallery name={l.name} photos={gallery} video={l.video ?? null} />

        {nearby.length > 0 && (
          <section data-daylight="0.55" aria-labelledby="nearby" className="mt-16">
            <h2 id="nearby" className="display display-md mb-6">
              More in {area?.name ?? "this area"}
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {nearby.map((o, n) => (
                <ListingCard key={o.slug} listing={o} index={n + 1} />
              ))}
            </div>
          </section>
        )}

        {/* a partnered farmhouse has already joined, so it doesn't ask the owner to list it */}
        {unclaimed && (
        <section data-daylight="0.62" aria-labelledby="owner" className="mt-16 rounded-[28px] border border-line p-6 md:p-10">
          <h2 id="owner" className="display display-md mb-2">
            Is this your farmhouse?
          </h2>
          <p className="mb-6 max-w-[60ch] text-muted">List it with Farmhouze for free and we&apos;ll send you guests, correct something here, or ask us to remove this page. We remove pages within 24 hours of confirming you&apos;re the owner.</p>
          <OwnerRequestForm listing={l.slug} />
        </section>
        )}
      </main>
      <Footer />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: `Farmhouses around ${city?.name}`, path: dirHref }, { name: l.name, path: `/farmhouses/${l.slug}` }])} />
    </>
  );
}
