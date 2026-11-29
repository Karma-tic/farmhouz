import { ArrowUpRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideBooking, GuideChecklist, GuideFaqs, GuideRelated } from "@/components/guides/GuideParts";
import { DirectoryStrip } from "@/components/listings/DirectoryStrip";
import { Footer } from "@/components/sections/Footer";
import { getCity } from "@/content/cities";
import { getGuide, guideBase, guidesFor } from "@/content/guides";
import { site } from "@/content/site";
import type { City } from "@/content/types";
import { farmsIn } from "@/lib/farms/server";
import { breadcrumbJsonLd, faqJsonLd, JsonLd } from "@/lib/seo";

/**
 * Guide pages for any city: the hub (/farmhouse-in-<city>) and one page per
 * occasion or area (/farmhouse-in-<city>/<topic>). Routes: src/app/guides/[city],
 * served at the public address by a rewrite in next.config.ts.
 */

const areaList = (c: City) => {
  const n = c.areas.map((a) => a.name);
  return n.length <= 1 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
};

const cityOrThrow = (city: string) => {
  const c = getCity(city);
  if (!c) throw new Error(`Unknown city "${city}" in src/content/cities.ts`);
  return c;
};

/* --------------------------------------------------------------------- hub */
export function hubMetadata(city: string): Metadata {
  const c = cityOrThrow(city);
  const base = guideBase(c.slug);
  const title = `Farmhouse in ${c.name} for Parties, Day Outs, Stays & Weddings`;
  const description = `Find a private farmhouse in ${c.name} for a birthday, day picnic, night stay, haldi, small wedding, pre-wedding shoot or offsite — in ${areaList(c)}. Free requests; we confirm with the owner.`;
  return { title: { absolute: `${title} · ${site.name}` }, description, alternates: { canonical: base }, openGraph: { title, description, url: base } };
}

const faqs = site.faqs.filter((f) => f.group !== "Payments").slice(0, 5);

export async function GuideHub({ city }: { city: string }) {
  const c = cityOrThrow(city);
  const base = guideBase(c.slug);
  const all = guidesFor(c.slug);
  const farms = await farmsIn(c.slug);
  return (
    <>
      <main id="main" className="container-x max-w-5xl pb-16 pt-[calc(var(--header-h)+2.5rem)]">
        <header data-daylight="0.25" className="mb-12">
          <p className="eyebrow mb-4 text-sage">
            {c.name} · {c.state}
          </p>
          <h1 className="display display-lg max-w-[16ch]">
            Farmhouses in <span className="italic-soft text-terra">{c.name}</span>
          </h1>
          <p className="mt-6 max-w-[64ch] text-lg text-muted">
            A whole farm for your group — for a day, a night or a weekend. Farmhouze visits farmhouses around {c.name}, checks your date with the owner and sends you a real quote. You only pay once it&apos;s confirmed, and there&apos;s no booking fee.
          </p>
        </header>

        <section data-daylight="0.4" aria-labelledby="by-occasion" className="mb-16">
          <h2 id="by-occasion" className="display display-md mb-6">
            By occasion
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {all.filter((g) => g.kind === "occasion").map((g) => (
              <li key={g.slug}>
                <Link href={`${base}/${g.slug}`} className="group flex h-full flex-col gap-2 rounded-[var(--radius-card)] border border-line bg-card p-5 hover:border-sage">
                  <span className="eyebrow text-sage">{g.eyebrow}</span>
                  <span className="display text-[1.35rem] leading-tight">
                    {g.h1[0]} {g.h1[1]}
                  </span>
                  <ArrowUpRight className="mt-auto size-5 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section data-daylight="0.52" aria-labelledby="by-area" className="mb-16">
          <h2 id="by-area" className="display display-md mb-6">
            By area
          </h2>
          <ul className="divide-y divide-line border-y border-line">
            {all.filter((g) => g.kind === "area").map((g) => (
              <li key={g.slug}>
                <Link href={`${base}/${g.slug}`} className="group flex min-h-14 flex-wrap items-center justify-between gap-2 py-3">
                  <span className="font-medium group-hover:text-terra">{g.h1[0].replace(/,$/, "")}</span>
                  <span className="eyebrow text-muted">{g.eyebrow.split(" · ").slice(1).join(" · ")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <DirectoryStrip daylight="0.58" city={c.slug} title={`Farmhouses around ${c.name}`} />
        <GuideBooking farms={farms} city={c.slug} title={`Farmhouses around ${c.name}`} />
        <GuideFaqs faqs={faqs} />
      </main>
      <Footer />
      <JsonLd data={faqJsonLd(faqs)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: `Farmhouses in ${c.name}`, path: base }])} />
    </>
  );
}

/* ------------------------------------------------------------------- topic */
export const topicParams = (city: string) => guidesFor(city).map((g) => ({ topic: g.slug }));

export function topicMetadata(city: string, topic: string): Metadata {
  const g = getGuide(city, topic);
  if (!g) return {};
  const base = guideBase(city);
  return {
    title: { absolute: `${g.metaTitle} · ${site.name}` },
    description: g.metaDescription,
    alternates: { canonical: `${base}/${g.slug}` },
    openGraph: { title: g.metaTitle, description: g.metaDescription, url: `${base}/${g.slug}` },
  };
}

export async function GuideTopic({ city, topic }: { city: string; topic: string }) {
  const c = cityOrThrow(city);
  const base = guideBase(c.slug);
  const g = getGuide(c.slug, topic);
  if (!g) notFound();
  const farms = (await farmsIn(c.slug)).filter((f) => (g.area ? f.area === g.area : true) && (g.occasion ? f.occasions.includes(g.occasion) : true));
  return (
    <>
      <main id="main" className="container-x max-w-5xl pb-16 pt-[calc(var(--header-h)+2.5rem)]">
        <nav aria-label="Breadcrumb" className="eyebrow mb-6 text-muted">
          <Link href="/" className="hover:text-ink">
            Home
          </Link>{" "}
          /{" "}
          <Link href={base} className="hover:text-ink">
            Farmhouses in {c.name}
          </Link>{" "}
          / <span aria-current="page">{g.eyebrow.split(" · ")[0]}</span>
        </nav>

        <header data-daylight="0.25" className="mb-12">
          <p className="eyebrow mb-4 text-sage">{g.eyebrow}</p>
          <h1 className="display display-lg max-w-[18ch]">
            {g.h1[0]} <span className="italic-soft text-terra">{g.h1[1]}</span>
          </h1>
          <div className="mt-6 flex max-w-[64ch] flex-col gap-4 text-lg text-muted">
            {g.intro.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>
        </header>

        <GuideChecklist title={g.checklistTitle} items={g.checklist} />

        {g.tips.length > 0 && (
          <section data-daylight="0.55" aria-labelledby="g-tips" className="mb-16">
            <h2 id="g-tips" className="display display-md mb-6">
              Tips from us
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              {g.tips.map((t) => (
                <div key={t.title} className="rounded-[var(--radius-card)] border border-line p-5">
                  <p className="mb-2 font-medium">{t.title}</p>
                  <p className="text-sm text-muted">{t.body}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {g.area ? (
          <DirectoryStrip daylight="0.6" city={c.slug} area={g.area} title={`Farmhouses in ${g.h1[0].replace(/^Farmhouses in /, "").replace(/,$/, "")}`} />
        ) : (
          <DirectoryStrip daylight="0.6" city={c.slug} limit={3} title="Farmhouses you can ask about" />
        )}
        <GuideBooking farms={farms} city={c.slug} occasion={g.waitlistOccasion} title={g.kind === "area" ? `Farmhouses in ${g.h1[0].replace(/^Farmhouses in /, "").replace(/,$/, "")}` : "Farmhouses that suit this"} />

        <section data-daylight="0.68" aria-labelledby="g-how" className="mb-16">
          <h2 id="g-how" className="display display-md mb-6">
            How booking works
          </h2>
          <ol className="grid gap-4 md:grid-cols-4">
            {site.steps.map((s, i) => (
              <li key={s.id} className="rounded-[var(--radius-card)] border border-line p-5">
                <span className="font-mono text-sm text-sage">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-2 font-medium">{s.title}</p>
                <p className="mt-1 text-sm text-muted">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <GuideFaqs faqs={g.faqs} />
        <GuideRelated city={c.slug} slugs={g.related} />
      </main>
      <Footer />
      <JsonLd data={faqJsonLd(g.faqs)} />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: `Farmhouses in ${c.name}`, path: base }, { name: g.metaTitle.split(" — ")[0], path: `${base}/${g.slug}` }])} />
    </>
  );
}
