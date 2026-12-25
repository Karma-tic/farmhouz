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

/** "A Day at Farmhouze": scrolling the page is living one day at the farm. */
export default function Home() {
  return (
    <>
      <main id="main">
        <Hero />
        {/* Placement only: the listed farmhouses come straight after the hero. */}
        <div className="container-x">
          <DirectoryStrip id="directory" daylight="0.52" className="mb-0 pb-[clamp(3rem,8vw,6rem)]" preferPartnered />
        </div>
        <Numbers />
        <Packages />
        <Gallery />
        <Celebrations />
        <Booking />
        <Reviews />
        <Location />
        <Faq />
        <NightFinale />
        {/* Placement only: the owners' section is last, just before the footer. */}
        <FarmWalk />
        {/* Holds the owners' section at its own late-morning sky through to the end of the page, so its dark text stays readable. */}
        <div aria-hidden="true" data-daylight="0.34" />
      </main>
      <Footer />
      <JsonLd data={orgJsonLd()} />
      <JsonLd data={faqJsonLd()} />
    </>
  );
}
