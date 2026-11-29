import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { DirectoryView } from "@/components/listings/DirectoryView";
import { Footer } from "@/components/sections/Footer";
import { getCity, liveCities, multiCity } from "@/content/cities";
import { site } from "@/content/site";
import { getListings } from "@/lib/listings/server";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

/** One city's directory, e.g. /indore/farmhouses. With a single live city, /farmhouses is that page. */
export function generateStaticParams() {
  return liveCities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[city]/farmhouses">): Promise<Metadata> {
  const c = getCity((await params).city);
  if (!c?.live) return {};
  const title = `Farmhouses around ${c.name} — ${c.areas.slice(0, 3).map((a) => a.name).join(", ")} & more`;
  const description = `Farmhouses around ${c.name} in one place, by area. Send a free request — Farmhouze calls the owner and checks your date.`;
  return { title: { absolute: `${title} · ${site.name}` }, description, alternates: { canonical: `/${c.slug}/farmhouses` }, openGraph: { title, description, url: `/${c.slug}/farmhouses` } };
}

export default async function CityDirectory({ params }: PageProps<"/[city]/farmhouses">) {
  const c = getCity((await params).city);
  if (!c?.live) notFound();
  if (!multiCity) redirect("/farmhouses");
  const listings = (await getListings()).filter((l) => l.city === c.slug);
  return (
    <>
      <DirectoryView
        cities={[c]}
        listings={listings}
        title={
          <>
            Farmhouses around <span className="italic-soft text-terra">{c.name}</span>
          </>
        }
      />
      <Footer />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: `Farmhouses around ${c.name}`, path: `/${c.slug}/farmhouses` }])} />
    </>
  );
}
