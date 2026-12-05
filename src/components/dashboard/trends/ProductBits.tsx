"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Heart, Minus, Package, Sparkles, Star } from "lucide-react";

import { useToggleSave } from "@/hooks/useCatalog";
import { trendLabel } from "@/lib/marketplaces";
import type { HistoryPoint, TrendProduct } from "@/types/catalog.types";

/** Product photo, or a coloured placeholder when the marketplace gave none. */
export function ProductImage({ src, alt, color, className = "" }: { src: string | null; alt: string; color: string; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center rounded-2xl ${className}`}
        style={{ background: `linear-gradient(135deg, ${color}33, ${color}0d)` }}
        aria-hidden
      >
        <Package className="size-1/3 opacity-80" style={{ color }} />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- marketplace images come from many hosts
  return <img src={src} alt={alt} className={`rounded-2xl bg-white object-contain ${className}`} onError={() => setFailed(true)} />;
}

export function Stars({ rating, reviews }: { rating: number | null; reviews?: number | null }) {
  if (rating == null) return <span className="text-sm text-gray-500">No rating yet</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-gray-300" title={`${rating} out of 5 stars`}>
      <Star className="size-4 fill-[#FFD60A] text-[#FFD60A]" />
      <b className="text-white">{rating.toFixed(1)}</b>
      {reviews != null && <span className="text-gray-400">({reviews.toLocaleString("en-GB")} reviews)</span>}
    </span>
  );
}

/** 0–100 bar with a plain-word label ("Hot"). */
export function TrendScoreBar({ score, color }: { score: number; color: string }) {
  const label = trendLabel(score);
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="text-gray-400">Trend score</span>
        <span>
          <b className="text-white">{Math.round(score)}</b>
          <span className="text-gray-500">/100</span>
          <span className="ml-2 font-medium" style={{ color: label.color }}>
            {label.text}
          </span>
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full" style={{ width: `${Math.min(Math.max(score, 2), 100)}%`, background: color }} />
      </div>
    </div>
  );
}

/** How the product moved since the previous 48-hour update. */
export function MovementBadge({ history }: { history?: HistoryPoint[] }) {
  const points = (history ?? []).filter((p) => p.rank != null);
  if (points.length < 2) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#DF11EE]/15 px-2.5 py-1 text-xs font-medium text-[#F07CFF]">
        <Sparkles className="size-3.5" /> New this update
      </span>
    );
  }
  const change = points[points.length - 2].rank! - points[points.length - 1].rank!;
  if (change > 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#00FF85]/15 px-2.5 py-1 text-xs font-medium text-[#00FF85]">
        <ArrowUp className="size-3.5" /> Up {change} {change === 1 ? "place" : "places"}
      </span>
    );
  }
  if (change < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-1 text-xs font-medium text-red-400">
        <ArrowDown className="size-3.5" /> Down {-change} {change === -1 ? "place" : "places"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-gray-300">
      <Minus className="size-3.5" /> Same place
    </span>
  );
}

/** Heart button: follow a product in "My Products". */
export function SaveButton({ product, withLabel = false }: { product: Pick<TrendProduct, "id" | "name" | "saved">; withLabel?: boolean }) {
  const toggle = useToggleSave();
  const saved = Boolean(product.saved);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggle.mutate({ product, save: !saved });
      }}
      disabled={toggle.isPending}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.name} from My Products` : `Save ${product.name} to My Products`}
      title={saved ? "Saved: click to remove" : "Save to My Products"}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border transition-colors disabled:opacity-60 ${
        withLabel ? "px-4 py-2 text-sm font-medium" : "size-10"
      } ${
        saved
          ? "border-[#DF11EE] bg-[#DF11EE]/15 text-[#F07CFF]"
          : "border-white/15 text-gray-300 hover:border-[#DF11EE] hover:text-[#F07CFF]"
      }`}
    >
      <Heart className={`size-4 ${saved ? "fill-current" : ""}`} />
      {withLabel && (saved ? "Saved" : "Save")}
    </button>
  );
}
