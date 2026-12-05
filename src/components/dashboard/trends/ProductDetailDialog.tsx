"use client";

import { Loader2 } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useAccess, useProductDetail } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import { formatNumber, formatPrice, formatTimeAgo } from "@/lib/format";
import { MARKETPLACES, rankColor } from "@/lib/marketplaces";

import TrendLineChart from "./charts/TrendLineChart";
import { ProductImage, SaveButton, Stars, TrendScoreBar } from "./ProductBits";
import { ProfitCalculator } from "./ProfitCalculator";

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0D181B]/60 p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-lg font-bold text-white">{value}</p>
      <p className="mt-0.5 text-xs text-gray-500">{hint}</p>
    </div>
  );
}

/** Everything about one product: numbers, price history and the profit calculator. */
export function ProductDetailDialog({
  productId,
  rank,
  onClose,
}: {
  productId: string | null;
  /** The product's place in the list it was opened from (sets the colour). */
  rank?: number;
  onClose: () => void;
}) {
  const { data: product, isLoading, error } = useProductDetail(productId);
  const { data: billing } = useAccess();
  const color = rankColor(rank);

  return (
    <Dialog open={Boolean(productId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto border-white/10 bg-[#111E21] text-white sm:max-w-3xl">
        {isLoading || !product ? (
          <div className="flex min-h-60 flex-col items-center justify-center gap-3 text-center">
            <DialogTitle className="sr-only">Product details</DialogTitle>
            {error ? (
              <p className="text-red-300">{getApiErrorMessage(error)}</p>
            ) : (
              <Loader2 className="size-8 animate-spin text-[#00EAFF]" aria-label="Loading" />
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 pr-6 sm:flex-row">
              <ProductImage src={product.image} alt={product.name} color={color} className="size-28 shrink-0" />
              <div className="min-w-0 space-y-2">
                <p className="text-sm font-medium" style={{ color: MARKETPLACES[product.marketplace]?.color }}>
                  {product.platform}
                  {product.category && <span className="text-gray-400"> · {product.category}</span>}
                </p>
                <DialogTitle className="text-xl leading-snug font-bold text-white">{product.name}</DialogTitle>
                <DialogDescription asChild>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                    <span className="text-2xl font-bold text-white">{formatPrice(product.price, product.currency)}</span>
                    <Stars rating={product.rating} reviews={product.reviewCount} />
                  </div>
                </DialogDescription>
                <SaveButton product={product} withLabel />
              </div>
            </div>

            <TrendScoreBar score={product.trendScore} color={color} />

            {/* Numbers in plain words */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat
                label="Place on the marketplace"
                value={product.salesRank != null ? `#${product.salesRank}` : "—"}
                hint="In its best-seller list"
              />
              <Stat
                label="Sold per month"
                value={product.estSales != null ? `~${formatNumber(product.estSales)}` : "—"}
                hint="An estimate"
              />
              <Stat
                label="Reviews"
                value={product.reviewCount != null ? formatNumber(product.reviewCount) : "—"}
                hint="More reviews = more buyers"
              />
              <Stat label="Last checked" value={formatTimeAgo(product.lastSeenAt)} hint="We check every 48 hours" />
            </div>

            {/* History */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-white/10 bg-[#0D181B]/60 p-4">
                <h4 className="font-semibold">Price over time</h4>
                <p className="text-xs text-gray-400">Each dot is one 48-hour update.</p>
                <div className="mt-2 h-48">
                  <TrendLineChart
                    field="price"
                    series={[{ key: "price", label: "Price", color, history: product.history ?? [] }]}
                    valueFormat={(v) => formatPrice(v, product.currency)}
                  />
                </div>
              </div>
              <div className="rounded-2xl border border-white/10 bg-[#0D181B]/60 p-4">
                <h4 className="font-semibold">Place on the marketplace over time</h4>
                <p className="text-xs text-gray-400">Higher on the chart = closer to #1.</p>
                <div className="mt-2 h-48">
                  <TrendLineChart field="rank" series={[{ key: "rank", label: "Place", color, history: product.history ?? [] }]} />
                </div>
              </div>
            </div>

            <ProfitCalculator key={product.id} product={product} locked={!billing?.access.categoryAccess} />

            <p className="text-center text-xs text-gray-500">
              TrendBurst shows market data only. Search for this product on {product.platform} to buy or list it.
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
