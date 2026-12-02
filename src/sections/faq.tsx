import { FaqScene } from "@/components/faq/faq-scene";
import { FaqSceneMobile } from "@/components/faq/faq-scene-mobile";
import { ResponsiveScene } from "@/components/responsive-scene";
import { faqsByCategory } from "@/lib/faq";
import { type PublicFaq, getFaqs } from "@/lib/platform-api";

/**
 * The FAQ section: questions fetched from the platform API at build time (any
 * tank with none falls back to the design's copy, and so does a failed
 * fetch), then the aquarium.
 */
const Faq = async () => {
  let docs: PublicFaq[] = [];
  try {
    docs = await getFaqs();
  } catch (error) {
    // The fallback copy keeps the build going.
    console.error("Error fetching FAQs from the platform API:", error);
  }
  const faqs = faqsByCategory(docs);

  return (
    <section id="faq" data-motion-scope className="relative w-full">
      <ResponsiveScene
        desktop={<FaqScene faqs={faqs} />}
        mobile={<FaqSceneMobile faqs={faqs} />}
      />
    </section>
  );
};

export default Faq;
