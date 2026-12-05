/**
 * Admin dashboard types (mirror the API responses).
 */

import type { UserStatus } from "@/types/auth.types";

export type PlanId = "basic" | "basic_addon";
export type BillingCycle = "monthly" | "annual";
export type SubscriptionStatus = "trialing" | "active" | "cancelled" | "expired";
export type UsageLevel = "high" | "medium" | "low";
export type Marketplace = "amazon" | "ebay" | "walmart";
export type RevenueRange = "daily" | "weekly" | "monthly" | "yearly";

export interface StatCardData {
  total: number;
  changePct: number;
  changeLabel: string;
  sparkline: number[];
}

export interface AdminStats {
  revenue: StatCardData & { currency: string };
  products: StatCardData;
  clicks: StatCardData;
}

export interface RevenueTrend {
  range: RevenueRange;
  currency: string;
  total: number;
  points: { label: string; date: string; value: number }[];
}

export interface UsersChart {
  months: number;
  rangeLabel: string;
  total: number;
  points: { label: string; date: string; count: number; changePct: number }[];
}

export interface RecentActivityItem {
  id: string;
  action: string;
  title: string;
  subtitle: string;
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  plan: PlanId | null;
  planLabel: string | null;
  subscriptionStatus: SubscriptionStatus | null;
  lastLoginAt: string | null;
  usage: UsageLevel;
  activityCount: number;
}

export interface AdminProductRow {
  id: string;
  name: string;
  category: string | null;
  marketplace: Marketplace;
  platform: string;
  image: string | null;
  isEdited: boolean;
}

export interface Category {
  id: string;
  name: string;
}

export interface AdminSubscriptionRow {
  id: string;
  userId: string | null;
  name: string;
  email: string | null;
  plan: PlanId;
  planLabel: string;
  billingCycle: BillingCycle;
  status: SubscriptionStatus;
  startDate: string;
  endDate: string | null;
}

export interface ListParams {
  page?: number;
  limit?: number;
  search?: string;
}
