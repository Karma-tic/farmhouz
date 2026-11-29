import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listings/ListingCard";
import { Footer } from "@/components/sections/Footer";
import { Button } from "@/components/ui/button";
import { getCity } from "@/content/cities";
import { site } from "@/content/site";
import { getListings } from "@/lib/listings/server";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

const title = "Farmhouses around Bhopal — Kerwa, Kolar Road, Bhadbhada & more";
const description =
  "Farmhouses around Bhopal in one place, by area. Pick one and send a free request — Farmhouze calls the owner and checks your date. Nothing to pay unless the owner confirms.";

export const metadata: Metadata = {
  title: { absolute: `${title} · ${site.name}` },
  description,
  alternates: { canonical: "/farmhouses" },
  openGraph: { title, description, url: "/farmhouses" },
};

export default async function Directory() {
  const listings = await getListings();
  const city = getCity("bhopal");
  const byArea = (city?.areas ?? []).map((a) => ({ area: a, items: listings.filter((l) => l.area === a.slug) })).filter((g) => g.items.length);
  return (
    <>
      <main id="main" className="container-x max-w-6xl pb-16 pt-[calc(var(--header-h)+2.5rem)]">
        <header data-daylight="0.25" className="mb-10">
          <p className="eyebrow mb-4 text-sage">Bhopal · {listings.length ? `${listings.length} farmhouses` : "Directory"}</p>
          <h1 className="display display-lg max-w-[18ch]">
            Farmhouses around <span className="italic-soft text-terra">Bhopal</span>
          </h1>
          <p className="mt-6 max-w-[64ch] text-lg text-muted">
            Farmhouses around the city, in one place. Most haven&apos;t signed up with Farmhouze yet — they&apos;re marked <span className="font-medium text-ink">Not yet partnered</span>. Pick one and send a free request: we call the owner, check your date and WhatsApp you what they say.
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

        {byArea.length > 0 && (
          <nav aria-label="Areas" className="mb-10 flex flex-wrap gap-2">
            {byArea.map(({ area, items }) => (
              <a key={area.slug} href={`#${area.slug}`} className="inline-flex min-h-10 items-center rounded-full border border-line px-4 text-sm hover:border-sage">
                {area.name} <span className="ml-2 font-mono text-muted">{items.length}</span>
              </a>
            ))}
          </nav>
        )}

        {byArea.length === 0 ? (
          <p className="rounded-[var(--radius-card)] border border-dashed border-line p-10 text-center text-muted">We&apos;re adding farmhouses now — check back soon, or WhatsApp us what you&apos;re planning.</p>
        ) : (
          byArea.map(({ area, items }) => (
            <section key={area.slug} id={area.slug} data-daylight="0.45" aria-labelledby={`h-${area.slug}`} className="mb-14 scroll-mt-[calc(var(--header-h)+1rem)]">
              <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id={`h-${area.slug}`} className="display display-md">
                  {area.name}
                </h2>
                <p className="text-sm text-muted">
                  {area.driveTime} from New Market · {area.blurb}
                </p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((l) => (
                  <ListingCard key={l.slug} listing={l} index={listings.indexOf(l)} />
                ))}
              </div>
            </section>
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
      <Footer />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Farmhouses around Bhopal", path: "/farmhouses" }])} />
    </>
  );
}
