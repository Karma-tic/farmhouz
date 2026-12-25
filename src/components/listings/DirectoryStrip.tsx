import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { liveCityNames, multiCity } from "@/content/cities";
import { getListings } from "@/lib/listings/server";
import { cn } from "@/lib/utils";
import { ListingCard } from "./ListingCard";
import { listingPhoto } from "@/lib/listings/photos";

/** A few directory farmhouses with a link to the full list. Renders nothing when there are none. */
export async function DirectoryStrip({
  area,
  city,
  title = `Farmhouses around ${liveCityNames}`,
  intro = "Pick one and send a free request — we call the owner and check your date for you.",
  limit = 6,
  daylight,
  className,
  id,
  preferPartnered = false,
}: {
  area?: string;
  /** only this city's farmhouses */
  city?: string;
  title?: string;
  intro?: string;
  limit?: number;
  daylight?: string;
  className?: string;
  id?: string;
  /** homepage: partnered farmhouses first, then those with their own photo, then the rest in their existing order */
  preferPartnered?: boolean;
}) {
  const all = await getListings();
  const filtered = all.filter((l) => (!city || l.city === city) && (!area || l.area === area));
  // stable sort: ties keep the existing order
  const rank = (l: (typeof filtered)[number]) => (l.status === "partnered" ? 0 : listingPhoto(l).representative ? 2 : 1);
  const items = preferPartnered ? [...filtered].sort((a, b) => rank(a) - rank(b)) : filtered;
  if (!items.length) return null;
  return (
    <section id={id} data-daylight={daylight} aria-labelledby={`${id ?? "dir"}-title`} className={cn("mb-16", className)}>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id={`${id ?? "dir"}-title`} className="display display-md">
            {title}
          </h2>
          <p className="mt-2 max-w-[60ch] text-muted">{intro}</p>
        </div>
        <Button asChild variant="outline" className="text-ink">
          <Link href={`${city && multiCity ? `/${city}/farmhouses` : "/farmhouses"}${area ? `#${area}` : ""}`}>
            See all {items.length} <ArrowRight />
          </Link>
        </Button>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.slice(0, limit).map((l) => (
          <ListingCard key={l.slug} listing={l} index={all.indexOf(l)} />
        ))}
      </div>
    </section>
  );
}
