"use client";

import { useState } from "react";
import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";
import { useOverview } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import { formatNumber, formatPrice } from "@/lib/format";
import { MARKETPLACES, rankColor, trendLabel } from "@/lib/marketplaces";
import type { TrendProduct } from "@/types/catalog.types";

import { AccessGate } from "./AccessGate";
import { EmptyState, Note, PageHeader, RefreshStatus } from "./Bits";
import { MovementBadge, ProductImage, SaveButton } from "./ProductBits";
import { ProductDetailDialog } from "./ProductDetailDialog";
import { MarketplaceLogo } from "@/components/dashboard/trends/MarketplaceLogo";

const TrendBars3D = dynamic(() => import("./charts/TrendBars3D"), { ssr: false });

interface Row {
  label: string;
  hint: string;
  value: (p: TrendProduct) => number | null;
  show: (p: TrendProduct) => React.ReactNode;
  /** Mark the highest value as the best. Omitted for price (cheaper is not always better). */
  best?: boolean;
}

const ROWS: Row[] = [
  { label: "Price", hint: "Today's price", value: (p) => p.price, show: (p) => formatPrice(p.price, p.currency) },
  {
    label: "Trend score",
    hint: "0–100, higher = hotter",
    value: (p) => p.trendScore,
    show: (p) => (
      <>
        {Math.round(p.trendScore)} <span style={{ color: trendLabel(p.trendScore).color }}>{trendLabel(p.trendScore).text}</span>
      </>
    ),
    best: true,
  },
  { label: "Rating", hint: "Out of 5 stars", value: (p) => p.rating, show: (p) => (p.rating != null ? `${p.rating.toFixed(1)} ★` : "—"), best: true },
  { label: "Reviews", hint: "More reviews = more buyers", value: (p) => p.reviewCount, show: (p) => (p.reviewCount != null ? formatNumber(p.reviewCount) : "—"), best: true },
  { label: "Sold per month", hint: "An estimate", value: (p) => p.estSales, show: (p) => (p.estSales != null ? `~${formatNumber(p.estSales)}` : "—"), best: true },
];

export function CompareView() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader title="Compare the #1s" subtitle="The best-selling product on each marketplace, side by side. Green marks the best in each row.">
        <RefreshStatus />
      </PageHeader>
      <AccessGate>{() => <CompareContent />}</AccessGate>
    </div>
  );
}

function CompareContent() {
  const { data, isLoading, error } = useOverview();
  const [openId, setOpenId] = useState<string | null>(null);

  if (isLoading) return <Skeleton className="h-[480px] rounded-3xl" />;
  if (error || !data) return <EmptyState title="Could not load the comparison" text={getApiErrorMessage(error)} />;

  const tops = data.topOne.filter((t): t is typeof t & { product: TrendProduct } => Boolean(t.product));
  if (tops.length === 0) return <EmptyState title="Nothing to compare yet" text="The lists fill up after the first data update." />;

  const bestOf = (row: Row) => {
    const values = tops.map((t) => row.value(t.product) ?? -Infinity);
    const max = Math.max(...values);
    return max === -Infinity ? null : max;
  };

  return (
    <>
      <section className="rounded-3xl border border-white/10 bg-[#111E21] p-4 sm:p-6">
        <h2 className="font-semibold text-white">Which #1 is hottest?</h2>
        <p className="text-sm text-gray-400">Trend score of each marketplace&apos;s #1. Taller = hotter.</p>
        <div className="mt-2 h-64">
          <TrendBars3D
            data={tops.map((t) => ({ label: t.platform, value: t.product.trendScore, color: MARKETPLACES[t.marketplace].color }))}
          />
        </div>
      </section>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-[#111E21]">
        <table className="w-full min-w-[640px] text-left">
          <thead>
            <tr className="border-b border-white/10">
              <th className="w-44 p-4" />
              {tops.map((t) => (
                <th key={t.marketplace} className="p-4 align-top font-normal">
                  <div className="flex items-center gap-2">
                    <MarketplaceLogo marketplace={MARKETPLACES[t.marketplace]} size={28} />
                    <span className="font-bold text-white">{t.platform}</span>
                  </div>
                  <div className="mt-3 flex gap-3">
                    <ProductImage src={t.product.image} alt={t.product.name} color={rankColor(1)} className="size-14 shrink-0" />
                    <div className="min-w-0 space-y-1.5">
                      <p className="line-clamp-2 text-sm font-semibold text-white">{t.product.name}</p>
                      <MovementBadge history={t.product.history} />
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenId(t.product.id)}
                      className="rounded-xl border border-white/15 px-3 py-1.5 text-sm text-white hover:border-[#00EAFF] hover:text-[#00EAFF]"
                    >
                      Details
                    </button>
                    <SaveButton product={t.product} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const best = row.best ? bestOf(row) : null;
              return (
                <tr key={row.label} className="border-b border-white/5 last:border-0">
                  <th scope="row" className="p-4 align-top font-normal">
                    <p className="font-semibold text-white">{row.label}</p>
                    <p className="text-xs text-gray-500">{row.hint}</p>
                  </th>
                  {tops.map((t) => {
                    const isBest = best != null && row.value(t.product) === best && tops.length > 1;
                    return (
                      <td key={t.marketplace} className="p-4 align-top text-white">
                        <span className={isBest ? "rounded-lg bg-[#00FF85]/15 px-2 py-1 font-semibold text-[#00FF85]" : ""}>
                          {row.show(t.product)}
                        </span>
                        {isBest && <span className="ml-2 text-xs text-[#00FF85]">Best</span>}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Note>Walmart prices are in US dollars; Amazon and eBay prices are in pounds.</Note>
      <ProductDetailDialog productId={openId} rank={1} onClose={() => setOpenId(null)} />
    </>
  );
}
