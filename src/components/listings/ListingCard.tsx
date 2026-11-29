import { ArrowUpRight, Car, Moon, PartyPopper, Users, Waves } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getArea, getCity } from "@/content/cities";
import { listingPhoto } from "@/lib/listings/photos";
import type { Listing } from "@/lib/listings/server";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }: { status: Listing["status"]; className?: string }) {
  return status === "partnered" ? (
    <span className={cn("inline-flex items-center rounded-full bg-sage px-3 py-1 text-xs font-medium text-cream", className)}>Partnered with Farmhouze</span>
  ) : (
    <span className={cn("inline-flex items-center rounded-full border border-line bg-cream px-3 py-1 text-xs font-medium text-ink", className)}>Not yet partnered</span>
  );
}

/** Small label on stock photos so nobody mistakes them for the listed farmhouse. */
export function RepresentativeTag({ className }: { className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full bg-ink/70 px-2.5 py-1 text-[0.7rem] font-medium text-cream backdrop-blur-sm", className)}>Representative photo</span>;
}

export function listingChips(l: Pick<Listing, "pool" | "overnight" | "events" | "guests">) {
  return [
    l.pool && { icon: Waves, label: "Pool" },
    l.overnight && { icon: Moon, label: "Night stays" },
    l.events && { icon: PartyPopper, label: "Events" },
    l.guests && { icon: Users, label: l.guests },
  ].filter(Boolean) as { icon: typeof Waves; label: string }[];
}

export function ListingCard({ listing }: { listing: Listing; index?: number }) {
  const area = getArea(listing.city, listing.area);
  const centre = getCity(listing.city)?.centre.name;
  const chips = listingChips(listing);
  const photo = listingPhoto(listing);
  return (
    <Link
      href={`/farmhouses/${listing.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-card shadow-soft transition-[box-shadow,border-color] duration-[var(--dur-ui)] hover:border-sage hover:shadow-lift"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-line">
        <Image
          src={photo.src}
          alt={photo.representative ? `Representative photo: ${photo.alt}` : photo.alt}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-500 ease-[var(--ease-out)] group-hover:scale-[1.04]"
        />
        <StatusBadge status={listing.status} className="absolute left-3 top-3" />
        {photo.representative && <RepresentativeTag className="absolute bottom-3 right-3" />}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="display text-[1.45rem] leading-tight">{listing.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Car className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {[listing.locality || area?.name, area && `${area.driveTime} from ${centre}`].filter(Boolean).join(" · ")}
          </p>
        </div>
        {chips.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.label} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-xs">
                <c.icon className="size-3.5 text-sage" strokeWidth={1.5} aria-hidden="true" />
                {c.label}
              </li>
            ))}
          </ul>
        )}
        <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-medium text-ink">
          {listing.status === "partnered" ? "View and request" : "Ask us to check your date"}
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
