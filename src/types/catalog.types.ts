/**
 * Trending product data from the API (/catalog, /billing, /users/me).
 */

export type MarketplaceId = "amazon" | "ebay" | "walmart";

export interface HistoryPoint {
  at: string;
  price: number | null;
  rank: number | null;
  trendScore: number | null;
  reviewCount?: number | null;
}

export interface TrendProduct {
  id: string;
  name: string;
  category: string | null;
  marketplace: MarketplaceId;
  platform: string;
  image: string | null;
  price: number | null;
  currency: string | null;
  rating: number | null;
  reviewCount: number | null;
  estSales: number | null;
  salesRank: number | null;
  trendScore: number;
  lastSeenAt: string | null;
  /** Position in the list being shown (1–5). */
  rank?: number;
  saved?: boolean;
  history?: HistoryPoint[];
}

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface CatalogMeta {
  marketplaces: { id: MarketplaceId; label: string }[];
  categories: Category[];
  lastRefreshedAt: string | null;
  nextRefreshAt: string | null;
  refreshing: boolean;
  refreshIntervalHours: number;
}

export interface TopList {
  marketplace: MarketplaceId;
  platform: string;
  category: string;
  refreshedAt: string | null;
  items: TrendProduct[];
}

export interface Overview {
  marketplaces: { id: MarketplaceId; platform: string; refreshedAt: string | null; items: TrendProduct[] }[];
  topOne: { marketplace: MarketplaceId; platform: string; product: TrendProduct | null }[];
}

export interface SavedProduct extends TrendProduct {
  savedAt: string;
  savedPrice: number | null;
  savedRank: number | null;
  /** Positive = the price went up since saving. */
  priceChange: number | null;
  /** Positive = the product climbed the list since saving. */
  rankChange: number | null;
}

export type ActivityType = "products" | "account" | "billing";

export interface ActivityItem {
  id: string;
  action: string;
  text: string;
  productId: string | null;
  productName: string | null;
  marketplace: MarketplaceId | null;
  createdAt: string;
}

// --- Access (trial + paywall) ---------------------------------------------------

export type AccessState = "admin" | "trial" | "active" | "ending" | "expired";
export type PlanId = "basic" | "basic_addon";

export interface Access {
  state: AccessState;
  hasAccess: boolean;
  categoryAccess: boolean;
  plan: PlanId | null;
  planLabel: string | null;
  billingCycle?: "monthly" | "annual";
  endsAt: string | null;
  daysLeft: number | null;
  hadTrial?: boolean;
}

export interface Plan {
  id: PlanId;
  label: string;
  /** In pence; null = price not set yet. */
  prices: { monthly: number | null; annual: number | null };
  features: string[];
  /** Personal Stripe checkout links; null until Stripe is set up. */
  links: { monthly: string | null; annual: string | null };
}

export interface BillingInfo {
  access: Access;
  plans: Plan[];
  currency: string;
  trialDays: number;
  portalUrl: string | null;
}
