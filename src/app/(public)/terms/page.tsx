import type { Metadata } from "next";

import { LegalPageView } from "@/components/public/legal/LegalPageView";

export const metadata: Metadata = { title: "Terms & Conditions | TrendBurst" };
export const revalidate = 60;

export default function TermsPage() {
  return <LegalPageView pageKey="terms" />;
}
