/**
 * Trending products, access and "my products" API calls.
 */

import api from "@/lib/api";
import type { ApiResponse, PaginatedResponse } from "@/types/api.types";
import type {
  ActivityItem,
  ActivityType,
  BillingInfo,
  CatalogMeta,
  MarketplaceId,
  Overview,
  SavedProduct,
  TopList,
  TrendProduct,
} from "@/types/catalog.types";

export const catalogService = {
  async getAccess() {
    const { data } = await api.get<ApiResponse<BillingInfo>>("/billing/access");
    return data.data;
  },

  async getMeta() {
    const { data } = await api.get<ApiResponse<CatalogMeta>>("/catalog/meta");
    return data.data;
  },

  async getOverview() {
    const { data } = await api.get<ApiResponse<Overview>>("/catalog/overview");
    return data.data;
  },

  async getTop(marketplace: MarketplaceId, category = "all") {
    const { data } = await api.get<ApiResponse<TopList>>("/catalog/top", { params: { marketplace, category } });
    return data.data;
  },

  async getProduct(id: string) {
    const { data } = await api.get<ApiResponse<TrendProduct>>(`/catalog/products/${id}`);
    return data.data;
  },

  async getSaved() {
    const { data } = await api.get<ApiResponse<SavedProduct[]>>("/users/me/saved");
    return data.data;
  },

  async save(productId: string) {
    await api.post("/users/me/saved", { productId });
  },

  async unsave(productId: string) {
    await api.delete(`/users/me/saved/${productId}`);
  },

  async getActivity(page = 1, type?: ActivityType, limit = 20) {
    const { data } = await api.get<PaginatedResponse<ActivityItem>>("/users/me/activity", { params: { page, limit, type } });
    return data;
  },
};
