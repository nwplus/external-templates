import { FoodCollection } from "@/components/food-collection";
import MotionGate from "@/components/motion-gate";
import { EVENT_STRUCTURED_DATA, serializeJsonLd } from "@/constants/seo";
import { getSponsors, type PublicSponsor } from "@/lib/platform-api";
import About from "@/sections/about";
import Faq from "@/sections/faq";
import Hero from "@/sections/hero";
import Navbar from "@/sections/navbar";
import PastProjects from "@/sections/past-projects";
import Recap from "@/sections/recap";
import SponsorsFooter from "@/sections/sponsors-footer";
import Stats from "@/sections/stats";
import Testimonials from "@/sections/testimonials";

export default async function Home() {
  let sponsors: PublicSponsor[] = [];
  try {
    sponsors = await getSponsors();
  } catch (error) {
    // Without the platform data the section still renders its artwork.
    console.error("Error fetching sponsors from the platform API:", error);
  }
  return (
    <div className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(EVENT_STRUCTURED_DATA),
        }}
      />
      <FoodCollection>
        <Navbar />
        <Hero />
        <About />
        <Stats />
        <Recap />
        <Testimonials />
        <PastProjects />
        <Faq />
        <SponsorsFooter sponsors={sponsors} />
        <MotionGate />
      </FoodCollection>
    </div>
  );
}
