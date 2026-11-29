import type { Metadata } from "next";
import { DirectoryView } from "@/components/listings/DirectoryView";
import { Footer } from "@/components/sections/Footer";
import { liveCities, liveCityNames } from "@/content/cities";
import { site } from "@/content/site";
import { getListings } from "@/lib/listings/server";
import { breadcrumbJsonLd, JsonLd } from "@/lib/seo";

/** All live cities' directory. With one city it reads exactly like that city's page. */
const areasLine = liveCities.length === 1 ? liveCities[0].areas.slice(0, 3).map((a) => a.name).join(", ") : "";
const title = liveCities.length === 1 ? `Farmhouses around ${liveCityNames} — ${areasLine} & more` : `Farmhouses around ${liveCityNames}`;
const description = `Farmhouses around ${liveCityNames} in one place, by area. Pick one and send a free request — Farmhouze calls the owner and checks your date. Nothing to pay unless the owner confirms.`;

export const metadata: Metadata = {
  title: { absolute: `${title} · ${site.name}` },
  description,
  alternates: { canonical: "/farmhouses" },
  openGraph: { title, description, url: "/farmhouses" },
};

export default async function Directory() {
  const listings = await getListings();
  return (
    <>
      <DirectoryView
        cities={liveCities}
        listings={listings}
        title={
          <>
            Farmhouses around <span className="italic-soft text-terra">{liveCityNames}</span>
          </>
        }
      />
      <Footer />
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: `Farmhouses around ${liveCityNames}`, path: "/farmhouses" }])} />
    </>
  );
}
