import { ArrowUpRight, Car, Moon, PartyPopper, Users, Waves } from "lucide-react";
import Link from "next/link";
import { getArea } from "@/content/cities";
import type { Listing } from "@/lib/listings/server";
import { cn } from "@/lib/utils";

const TINTS = ["bg-sage/15 text-sage", "bg-wheat/25 text-ink", "bg-terra/12 text-terra"];

/** Simple hills-and-trees motif, so listings without photos still read as a place. */
export function ListingMotif({ seed, className }: { seed: string; className?: string }) {
  const n = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0);
  const h1 = 58 + (n % 14);
  const h2 = 66 + ((n >> 2) % 12);
  const tx = 40 + (n % 220);
  return (
    <svg viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden="true" className={cn("h-full w-full", className)}>
      <path d={`M0 ${h1} C 70 ${h1 - 26}, 140 ${h1 - 6}, 200 ${h1 - 18} S 300 ${h1 - 30}, 320 ${h1 - 14} V120 H0 Z`} fill="currentColor" opacity="0.18" />
      <path d={`M0 ${h2 + 10} C 90 ${h2 - 8}, 170 ${h2 + 14}, 250 ${h2} S 310 ${h2 - 6}, 320 ${h2 + 2} V120 H0 Z`} fill="currentColor" opacity="0.28" />
      {[0, 1, 2].map((i) => {
        const x = (tx + i * 26) % 300;
        const y = h2 + 4 - i * 3;
        return (
          <g key={i} fill="currentColor" opacity="0.5">
            <circle cx={x} cy={y - 14} r={9 - i} />
            <rect x={x - 1.2} y={y - 6} width="2.4" height="10" />
          </g>
        );
      })}
      <circle cx={260 - (n % 120)} cy={26} r="9" fill="currentColor" opacity="0.25" />
    </svg>
  );
}

export function StatusBadge({ status, className }: { status: Listing["status"]; className?: string }) {
  return status === "partnered" ? (
    <span className={cn("inline-flex items-center rounded-full bg-sage px-3 py-1 text-xs font-medium text-cream", className)}>Partnered with Farmhouze</span>
  ) : (
    <span className={cn("inline-flex items-center rounded-full border border-line bg-cream px-3 py-1 text-xs font-medium text-muted", className)}>Not yet partnered</span>
  );
}

export function listingChips(l: Pick<Listing, "pool" | "overnight" | "events" | "guests">) {
  return [
    l.pool && { icon: Waves, label: "Pool" },
    l.overnight && { icon: Moon, label: "Night stays" },
    l.events && { icon: PartyPopper, label: "Events" },
    l.guests && { icon: Users, label: l.guests },
  ].filter(Boolean) as { icon: typeof Waves; label: string }[];
}

export function ListingCard({ listing, index = 0 }: { listing: Listing; index?: number }) {
  const area = getArea(listing.city, listing.area);
  const chips = listingChips(listing);
  return (
    <Link
      href={`/farmhouses/${listing.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-card shadow-soft transition-[box-shadow,border-color] duration-[var(--dur-ui)] hover:border-sage hover:shadow-lift"
    >
      <div className={cn("relative h-28", TINTS[index % TINTS.length])}>
        <ListingMotif seed={listing.slug} />
        <StatusBadge status={listing.status} className="absolute left-4 top-4" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <p className="display text-[1.45rem] leading-tight">{listing.name}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
            <Car className="size-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
            {[listing.locality || area?.name, area && `${area.driveTime} from New Market`].filter(Boolean).join(" · ")}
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
