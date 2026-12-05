/**
 * TanStack Query hooks for trending products, access and "my products".
 */

"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { getApiErrorCode, getApiErrorMessage } from "@/lib/api";
import { catalogService } from "@/services/catalog.service";
import type { ActivityType, MarketplaceId, TrendProduct } from "@/types/catalog.types";

export const catalogKeys = {
  access: ["billing", "access"] as const,
  meta: ["catalog", "meta"] as const,
  overview: ["catalog", "overview"] as const,
  top: (marketplace: MarketplaceId, category: string) => ["catalog", "top", marketplace, category] as const,
  product: (id: string) => ["catalog", "product", id] as const,
  saved: ["users", "saved"] as const,
  activity: (page: number, type?: ActivityType) => ["users", "activity", page, type ?? "all"] as const,
};

/** Trial / plan / paywall state, plus plans and checkout links. */
export function useAccess() {
  return useQuery({ queryKey: catalogKeys.access, queryFn: catalogService.getAccess, staleTime: 60_000 });
}

/** Categories and refresh times. Works even after the trial ends. */
export function useCatalogMeta() {
  return useQuery({ queryKey: catalogKeys.meta, queryFn: catalogService.getMeta, staleTime: 60_000 });
}

// Product data is locked once access ends: refetch the access state so the
// page switches to the subscribe screen instead of showing an error.
function useOnLocked() {
  const queryClient = useQueryClient();
  return (error: unknown) => {
    if (getApiErrorCode(error) === "SUBSCRIPTION_REQUIRED") {
      queryClient.invalidateQueries({ queryKey: catalogKeys.access });
    }
  };
}

function lockedAwareRetry(failureCount: number, error: unknown) {
  const code = getApiErrorCode(error);
  if (code === "SUBSCRIPTION_REQUIRED" || code === "PLAN_UPGRADE_REQUIRED") return false;
  return failureCount < 1;
}

export function useOverview(enabled = true) {
  const onLocked = useOnLocked();
  return useQuery({
    queryKey: catalogKeys.overview,
    queryFn: () => catalogService.getOverview().catch((error) => { onLocked(error); throw error; }),
    enabled,
    retry: lockedAwareRetry,
  });
}

export function useTopList(marketplace: MarketplaceId, category: string, enabled = true) {
  const onLocked = useOnLocked();
  return useQuery({
    queryKey: catalogKeys.top(marketplace, category),
    queryFn: () => catalogService.getTop(marketplace, category).catch((error) => { onLocked(error); throw error; }),
    enabled,
    retry: lockedAwareRetry,
  });
}

export function useProductDetail(id: string | null) {
  return useQuery({
    queryKey: catalogKeys.product(id ?? ""),
    queryFn: () => catalogService.getProduct(id!),
    enabled: Boolean(id),
    retry: lockedAwareRetry,
  });
}

export function useSavedProducts(enabled = true) {
  return useQuery({ queryKey: catalogKeys.saved, queryFn: catalogService.getSaved, enabled, retry: lockedAwareRetry });
}

/** Save / remove a product. Updates every list on screen straight away. */
export function useToggleSave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ product, save }: { product: Pick<TrendProduct, "id" | "name">; save: boolean }) =>
      save ? catalogService.save(product.id) : catalogService.unsave(product.id),
    onSuccess: (_data, { product, save }) => {
      queryClient.invalidateQueries({ queryKey: ["catalog"] });
      queryClient.invalidateQueries({ queryKey: catalogKeys.saved });
      queryClient.invalidateQueries({ queryKey: ["users", "activity"] });
      toast.success(save ? "Saved to My Products" : "Removed from My Products", { description: product.name });
    },
    onError: (error) => toast.error(getApiErrorMessage(error)),
  });
}

export function useMyActivity(page = 1, type?: ActivityType) {
  return useQuery({
    queryKey: catalogKeys.activity(page, type),
    queryFn: () => catalogService.getActivity(page, type),
    placeholderData: keepPreviousData,
  });
}
