import { Booking } from "@/components/sections/Booking";
import { Celebrations } from "@/components/sections/Celebrations";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Gallery } from "@/components/sections/Gallery";
import { Hero } from "@/components/sections/Hero";
import { Location } from "@/components/sections/Location";
import { NightFinale } from "@/components/sections/NightFinale";
import { Numbers } from "@/components/sections/Numbers";
import { Packages } from "@/components/sections/Packages";
import { Reviews } from "@/components/sections/Reviews";
import { FarmWalk } from "@/components/sections/FarmWalk";
import { DirectoryStrip } from "@/components/listings/DirectoryStrip";
import { faqJsonLd, JsonLd, orgJsonLd } from "@/lib/seo";
import { getListings } from "@/lib/listings/server";
import { site } from "@/content/site";

/** "A Day at Farmhouze": scrolling the page is living one day at the farm. */
export default async function Home() {
  const listedCount = site.launched ? 0 : (await getListings()).length;
  return (
    <>
      <main id="main">
        <Hero listedCount={listedCount} />
        {/* Pre-launch: the listed farmhouses come straight after the hero; the one owners' section moves to the bottom, just before the footer. */}
        {!site.launched && (
          <div className="container-x pt-[clamp(2.5rem,6vw,4.5rem)]">
            <DirectoryStrip id="directory" daylight="0.1" className="mb-0 pb-[clamp(3rem,8vw,6rem)]" preferPartnered />
          </div>
        )}
        <Numbers listedCount={listedCount} />
        {site.launched && <FarmWalk />}
        <Packages />
        {site.launched && (
          <div className="container-x">
            <DirectoryStrip id="directory" daylight="0.52" className="mb-0 pb-[clamp(3rem,8vw,6rem)]" />
          </div>
        )}
        <Gallery />
        <Celebrations />
        <Booking />
        <Reviews />
        <Location />
        <Faq />
        <NightFinale />
        {/* Pre-launch: the one owners' section, last, just before the footer. */}
        {!site.launched && <FarmWalk />}
      </main>
      <Footer />
      <JsonLd data={orgJsonLd()} />
      <JsonLd data={faqJsonLd()} />
    </>
  );
}
