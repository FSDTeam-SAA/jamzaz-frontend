import Image from "next/image";

import type { MarketplaceInfo } from "@/lib/marketplaces";

/** A marketplace logo in a round badge, on the background that logo needs. */
export function MarketplaceLogo({ marketplace, size, className = "" }: { marketplace: MarketplaceInfo; size: number; className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-white/15 ${className}`}
      style={{ width: size, height: size, backgroundColor: marketplace.logoBg, padding: Math.max(2, Math.round(size * 0.12)) }}
    >
      <Image src={marketplace.logo} alt="" width={size} height={size} className="size-full object-contain" />
    </span>
  );
}
