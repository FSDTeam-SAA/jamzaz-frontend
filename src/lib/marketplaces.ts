/**
 * Marketplace and chart colours shared by the dashboard.
 */

import type { MarketplaceId } from "@/types/catalog.types";

export interface MarketplaceInfo {
  id: MarketplaceId;
  label: string;
  logo: string;
  /** Circle behind the logo: the Amazon logo is white, so it needs a dark one. */
  logoBg: string;
  /** Accent used for the marketplace's own card and heading. */
  color: string;
  href: string;
  /** Shown under the page title. */
  note?: string;
}

export const MARKETPLACE_LIST: MarketplaceInfo[] = [
  {
    id: "amazon",
    label: "Amazon",
    logo: "/assets/pablic_assetes/fetures/platform2.png",
    logoBg: "#131921",
    color: "#FF9900",
    href: "/dashboard/amazon",
  },
  {
    id: "ebay",
    label: "eBay",
    logo: "/assets/pablic_assetes/fetures/platform3.png",
    logoBg: "#FFFFFF",
    color: "#E53238",
    href: "/dashboard/ebay",
  },
  {
    id: "walmart",
    label: "Walmart",
    logo: "/assets/pablic_assetes/fetures/platform1.png",
    logoBg: "#FFFFFF",
    color: "#0071DC",
    href: "/dashboard/walmart",
    note: "Walmart sells in the US, so its prices are shown in US dollars.",
  },
];

export const MARKETPLACES = Object.fromEntries(MARKETPLACE_LIST.map((m) => [m.id, m])) as Record<
  MarketplaceId,
  MarketplaceInfo
>;

export function isMarketplaceId(value: string): value is MarketplaceId {
  return value in MARKETPLACES;
}

/**
 * One colour per position in a Top 10 list. The same colour is used for the
 * product's card border, its pie slice, its bar and its line, so a user can
 * match a chart to a product at a glance. #1 is the green one (biggest slice).
 * Ten clearly different neon colours, so no two products in a list look alike.
 */
export const RANK_COLORS = [
  "#00FF85", // 1 green
  "#00EAFF", // 2 cyan
  "#DF11EE", // 3 magenta
  "#FFD60A", // 4 yellow
  "#915DFF", // 5 purple
  "#FF8A1F", // 6 orange
  "#FF4D6D", // 7 red-pink
  "#3D7BFF", // 8 blue
  "#C6FF3D", // 9 lime
  "#D9E2EC", // 10 silver
];

export function rankColor(rank: number | undefined) {
  return RANK_COLORS[((rank ?? 1) - 1) % RANK_COLORS.length];
}

/** Plain-word label for a 0–100 trend score. */
export function trendLabel(score: number) {
  if (score >= 75) return { text: "Very hot", color: "#00FF85" };
  if (score >= 55) return { text: "Hot", color: "#00EAFF" };
  if (score >= 35) return { text: "Warming up", color: "#FFD60A" };
  return { text: "Steady", color: "#9CA3AF" };
}
