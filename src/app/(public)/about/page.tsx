import type { Metadata } from "next";

import AboutHero from "@/components/public/about/AboutHero";
import BuiltForClaritySection from "@/components/public/about/BuiltForClaritySection";
import CorePillarsSection from "@/components/public/about/CorePillarsSection";
import OurApproachSection from "@/components/public/about/OurApproachSection";
import WhoWeAreSection from "@/components/public/about/WhoWeAreSection";
import WhyExistsSection from "@/components/public/about/WhyExistsSection";
import { getSiteContent } from "@/lib/siteContent";

export const metadata: Metadata = { title: "About Us | TrendBurst" };
export const revalidate = 60;

/** About page. The text is edited in the admin dashboard (About Page). */
export default async function AboutPage() {
  const content = await getSiteContent("about");
  return (
    <div>
      <AboutHero content={content?.hero} />
      <WhoWeAreSection content={content?.whoWeAre} />
      <CorePillarsSection content={content?.focus} />
      <WhyExistsSection content={content?.why} />
      <OurApproachSection content={content?.approach} />
      <BuiltForClaritySection content={content?.closing} />
    </div>
  );
}
