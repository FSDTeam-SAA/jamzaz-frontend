/**
 * Features Page
 */

import { FeaturesHeroSection } from "@/components/public/features/FeaturesHeroSection";
import { CoreFeaturesSection } from "@/components/public/features/CoreFeaturesSection";
import { SupportedPlatformsSection } from "@/components/public/features/SupportedPlatformsSection";
import {
  HowItWorksSection,
  WorkStep,
} from "@/components/public/features/HowItWorksSection";

import walmartLogo from "../../../../public/assets/pablic_assetes/fetures/platform1.png";
import amazonLogo from "../../../../public/assets/pablic_assetes/fetures/platform2.png";
import ebayLogo from "../../../../public/assets/pablic_assetes/fetures/platform3.png";
import { ShoppingBag, Search, Zap } from "lucide-react";
import { FeaturesCtaSection } from "@/components/public/features/FeaturesCtaSection";

const platforms = [
  {
    id: 1,
    image: amazonLogo,
    alt: "Amazon logo",
    title: "Amazon",
    description:
      "See the Top 10 best-selling products on Amazon, with clear pie, bar and line charts.",
  },
  {
    id: 2,
    image: ebayLogo,
    alt: "eBay logo",
    title: "eBay",
    description:
      "See the Top 10 trending products on eBay, with simple charts that show how they compare.",
  },
  {
    id: 3,
    image: walmartLogo,
    alt: "Walmart logo",
    title: "Walmart",
    description:
      "See the Top 10 best-selling products on Walmart, all shown here on TrendBurst.",
  },
];

const steps: WorkStep[] = [
  {
    id: 1,
    number: "01",
    icon: <ShoppingBag size={24} />,
    title: "Sign up",
    description:
      "Create your account and start your 3-day free trial. You get full access.",
    color: "cyan",
  },
  {
    id: 2,
    number: "02",
    icon: <Search size={24} />,
    title: "Pick a marketplace",
    description:
      "Choose Amazon, eBay or Walmart. See the Top 10 products with easy charts.",
    color: "green",
  },
  {
    id: 3,
    number: "03",
    icon: <Zap size={24} />,
    title: "Upgrade for more",
    description:
      "Keep going with Basic. Add the add-on to see the Top 10 in every category.",
    color: "purple",
  },
];

export default function FeaturesPage() {
  return (
    <>
      <FeaturesHeroSection />
      <CoreFeaturesSection />
      <SupportedPlatformsSection platforms={platforms} />
      <HowItWorksSection
        steps={steps}
        subtitle="Getting started is easy. Just three simple steps."
      />
      <FeaturesCtaSection />
    </>
  );
}
