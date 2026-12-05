import type { Metadata } from "next";

import { LegalPageView } from "@/components/public/legal/LegalPageView";

export const metadata: Metadata = { title: "Privacy Policy | TrendBurst" };
export const revalidate = 60;

export default function PrivacyPolicyPage() {
  return <LegalPageView pageKey="privacy" />;
}
