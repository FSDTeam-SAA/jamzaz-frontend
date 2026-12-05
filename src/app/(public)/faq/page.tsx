import type { Metadata } from "next";

import FAQSection from "@/components/public/faq/FAQSection";
import { getSiteContent } from "@/lib/siteContent";

export const metadata: Metadata = { title: "FAQ | TrendBurst" };
export const revalidate = 60;

/** FAQ page. Questions are edited in the admin dashboard (FAQ). */
export default async function FaqPage() {
  const content = await getSiteContent("faq");
  return <FAQSection content={content ?? undefined} />;
}
