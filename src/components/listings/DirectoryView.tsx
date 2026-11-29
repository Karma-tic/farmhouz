import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { City } from "@/content/types";
import type { Listing } from "@/lib/listings/server";
import { ListingCard } from "./ListingCard";

/**
 * The directory body for one city or several: a heading per city when there's
 * more than one, then the city's areas with their farmhouses.
 */
export function DirectoryView({ cities, listings, title }: { cities: City[]; listings: Listing[]; title: React.ReactNode }) {
  const groups = cities
    .map((c) => ({ city: c, areas: c.areas.map((a) => ({ area: a, items: listings.filter((l) => l.city === c.slug && l.area === a.slug) })).filter((g) => g.items.length) }))
    .filter((g) => g.areas.length);
  const many = groups.length > 1;
  const count = groups.reduce((n, g) => n + g.areas.reduce((m, a) => m + a.items.length, 0), 0);
  const placeName = cities.length === 1 ? cities[0].name : "the city";

  return (
    <main id="main" className="container-x max-w-6xl pb-16 pt-[calc(var(--header-h)+2.5rem)]">
      <header data-daylight="0.25" className="mb-10">
        <p className="eyebrow mb-4 text-sage">
          {cities.length === 1 ? cities[0].name : cities.map((c) => c.name).join(" · ")} · {count ? `${count} farmhouses` : "Directory"}
        </p>
        <h1 className="display display-lg max-w-[18ch]">{title}</h1>
        <p className="mt-6 max-w-[64ch] text-lg text-muted">
          Farmhouses around {placeName}, in one place. Most haven&apos;t signed up with Farmhouze yet — they&apos;re marked <span className="font-medium text-ink">Not yet partnered</span>. Pick one and send a free request: we call the owner, check your date and WhatsApp you what they say.
        </p>
      </header>

      <ol data-daylight="0.35" className="mb-12 grid gap-3 sm:grid-cols-3">
        {[
          ["Pick a farmhouse", "Details here come from what each farmhouse shares publicly. We haven't visited every one yet."],
          ["Send a free request", "Your date, group size and what you're planning. No payment, no account."],
          ["We ask the owner", "We call them and come back to you with what they say, usually within a day."],
        ].map(([t, b], n) => (
          <li key={t} className="rounded-[var(--radius-card)] border border-line p-5">
            <span className="font-mono text-sm text-sage">{String(n + 1).padStart(2, "0")}</span>
            <p className="mt-2 font-medium">{t}</p>
            <p className="mt-1 text-sm text-muted">{b}</p>
          </li>
        ))}
      </ol>

      {groups.length > 0 && (
        <nav aria-label="Areas" className="mb-10 flex flex-wrap gap-2">
          {groups.flatMap(({ city, areas }) =>
            areas.map(({ area, items }) => (
              <a key={`${city.slug}-${area.slug}`} href={`#${area.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm hover:border-sage">
                {many ? `${city.name} · ` : ""}
                {area.name} <span className="ml-2 font-mono text-muted">{items.length}</span>
              </a>
            )),
          )}
        </nav>
      )}

      {groups.length === 0 ? (
        <p className="rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center text-muted">We&apos;re adding farmhouses now — check back soon, or WhatsApp us what you&apos;re planning.</p>
      ) : (
        groups.map(({ city, areas }) => (
          <div key={city.slug}>
            {many && (
              <h2 id={`city-${city.slug}`} className="display display-lg mb-8 mt-4 scroll-mt-[calc(var(--header-h)+1rem)]">
                <Link href={`/${city.slug}/farmhouses`} className="hover:text-terra">
                  {city.name}
                </Link>
              </h2>
            )}
            {areas.map(({ area, items }) => (
              <section key={area.slug} id={area.slug} data-daylight="0.45" aria-labelledby={`h-${area.slug}`} className="mb-14 scroll-mt-[calc(var(--header-h)+1rem)]">
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                  {many ? (
                    <h3 id={`h-${area.slug}`} className="display display-md">
                      {area.name}
                    </h3>
                  ) : (
                    <h2 id={`h-${area.slug}`} className="display display-md">
                      {area.name}
                    </h2>
                  )}
                  <p className="text-sm text-muted">
                    {area.driveTime} from {city.centre.name} · {area.blurb}
                  </p>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((l) => (
                    <ListingCard key={l.slug} listing={l} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ))
      )}

      <aside data-daylight="0.6" className="mt-4 flex flex-col gap-4 rounded-[28px] border border-line bg-card p-6 md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <p className="display display-md">Own one of these farmhouses?</p>
          <p className="mt-2 max-w-[56ch] text-muted">List it with us for free, correct its details, or ask us to remove it — use the form at the bottom of its page. Not here yet? Add it yourself.</p>
        </div>
        <Button asChild variant="outline" className="shrink-0 self-start text-ink md:self-auto">
          <Link href="/list-your-farmhouse?ref=directory">
            List your farmhouse <ArrowRight />
          </Link>
        </Button>
      </aside>
    </main>
  );
}
