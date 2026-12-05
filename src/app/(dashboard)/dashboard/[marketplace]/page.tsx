import { notFound } from "next/navigation";

import { MarketplaceView } from "@/components/dashboard/trends/MarketplaceView";
import { isMarketplaceId } from "@/lib/marketplaces";

export default async function MarketplacePage({ params }: { params: Promise<{ marketplace: string }> }) {
  const { marketplace } = await params;
  if (!isMarketplaceId(marketplace)) notFound();
  return <MarketplaceView marketplace={marketplace} />;
}
