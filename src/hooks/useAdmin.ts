/**
 * React Query hooks for the admin dashboard.
 */

"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorMessage } from "@/lib/api";
import { adminService } from "@/services/admin.service";
import type { ListParams, PlanId, RevenueRange, SubscriptionStatus } from "@/types/admin.types";
import type { UserStatus } from "@/types/auth.types";

export const adminKeys = {
  all: ["admin"] as const,
  stats: () => [...adminKeys.all, "stats"] as const,
  revenueTrend: (range: RevenueRange) => [...adminKeys.all, "revenue-trend", range] as const,
  usersChart: (months: number) => [...adminKeys.all, "users-chart", months] as const,
  recentActivity: (days: number) => [...adminKeys.all, "recent-activity", days] as const,
  users: (params: object) => [...adminKeys.all, "users", params] as const,
  products: (params: object) => [...adminKeys.all, "products", params] as const,
  categories: () => [...adminKeys.all, "categories"] as const,
  subscriptions: (params: object) => [...adminKeys.all, "subscriptions", params] as const,
};

// Admin data should be fresh when navigating between pages.
const FRESH = { staleTime: 30 * 1000 };

export function useAdminStats() {
  return useQuery({ queryKey: adminKeys.stats(), queryFn: adminService.getStats, ...FRESH });
}

export function useRevenueTrend(range: RevenueRange) {
  return useQuery({
    queryKey: adminKeys.revenueTrend(range),
    queryFn: () => adminService.getRevenueTrend(range),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useUsersChart(months: number) {
  return useQuery({
    queryKey: adminKeys.usersChart(months),
    queryFn: () => adminService.getUsersChart(months),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useRecentActivity(days: number) {
  return useQuery({
    queryKey: adminKeys.recentActivity(days),
    queryFn: () => adminService.getRecentActivity(days),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useAdminUsers(params: ListParams & { status?: UserStatus }) {
  return useQuery({
    queryKey: adminKeys.users(params),
    queryFn: () => adminService.getUsers(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useAdminProducts(params: ListParams) {
  return useQuery({
    queryKey: adminKeys.products(params),
    queryFn: () => adminService.getProducts(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useCategories() {
  return useQuery({ queryKey: adminKeys.categories(), queryFn: adminService.getCategories, staleTime: 5 * 60 * 1000 });
}

export function useAdminSubscriptions(params: ListParams & { plan?: PlanId; status?: SubscriptionStatus }) {
  return useQuery({
    queryKey: adminKeys.subscriptions(params),
    queryFn: () => adminService.getSubscriptions(params),
    placeholderData: keepPreviousData,
    ...FRESH,
  });
}

export function useSetUserBanned() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, banned }: { id: string; banned: boolean }) =>
      banned ? adminService.banUser(id) : adminService.unbanUser(id),
    retry: false,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, name, category }: { id: string; name: string; category: string }) =>
      adminService.updateProduct(id, { name, category }),
    retry: false,
    onSuccess: (response) => {
      toast.success(response.message);
      queryClient.invalidateQueries({ queryKey: adminKeys.all });
    },
  });
}
