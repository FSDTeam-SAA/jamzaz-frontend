/**
 * Admin Service — every call requires an admin session.
 */

import api from "@/lib/api";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";
import type {
  AdminProductRow,
  AdminStats,
  AdminSubscriptionRow,
  AdminUserRow,
  Category,
  ListParams,
  PlanId,
  RecentActivityItem,
  RevenueRange,
  RevenueTrend,
  SubscriptionStatus,
  UsersChart,
} from "@/types/admin.types";
import type { UserStatus } from "@/types/auth.types";

/** Drops empty values so the URL stays clean (and "all" never reaches the API). */
function cleanParams(params: object) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== "" && value !== "all"),
  );
}

export const adminService = {
  getStats: async () => (await api.get<ApiResponse<AdminStats>>("/admin/stats")).data.data,

  getRevenueTrend: async (range: RevenueRange) =>
    (await api.get<ApiResponse<RevenueTrend>>("/admin/revenue-trend", { params: { range } })).data.data,

  getUsersChart: async (months: number) =>
    (await api.get<ApiResponse<UsersChart>>("/admin/users-chart", { params: { months } })).data.data,

  getRecentActivity: async (days: number, limit = 6) =>
    (await api.get<ApiResponse<RecentActivityItem[]>>("/admin/recent-activity", { params: { days, limit } })).data
      .data,

  getUsers: async (params: ListParams & { status?: UserStatus }) =>
    (await api.get<PaginatedResponse<AdminUserRow>>("/admin/users", { params: cleanParams(params) })).data,

  banUser: async (id: string) => (await api.patch<ApiResponse<{ id: string; status: UserStatus }>>(`/admin/users/${id}/ban`)).data,

  unbanUser: async (id: string) =>
    (await api.patch<ApiResponse<{ id: string; status: UserStatus }>>(`/admin/users/${id}/unban`)).data,

  getProducts: async (params: ListParams) =>
    (await api.get<PaginatedResponse<AdminProductRow>>("/admin/products", { params: cleanParams(params) })).data,

  updateProduct: async (id: string, body: { name: string; category: string }) =>
    (await api.patch<ApiResponse<AdminProductRow>>(`/admin/products/${id}`, body)).data,

  getCategories: async () => (await api.get<ApiResponse<Category[]>>("/admin/categories")).data.data,

  getSubscriptions: async (params: ListParams & { plan?: PlanId; status?: SubscriptionStatus }) =>
    (await api.get<PaginatedResponse<AdminSubscriptionRow>>("/admin/subscriptions", { params: cleanParams(params) }))
      .data,
};
