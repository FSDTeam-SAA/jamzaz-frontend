"use client";

import { ChevronRight } from "lucide-react";

import { formatNumber, formatPrice } from "@/lib/format";
import { rankColor } from "@/lib/marketplaces";
import type { TrendProduct } from "@/types/catalog.types";

import {
  MovementBadge,
  ProductImage,
  SaveButton,
  Stars,
  TrendScoreBar,
} from "./ProductBits";

/**
 * One product in a Top 10 list. The border uses the product's rank colour,
 * the same colour as its slice, bar and line in the charts above.
 * `compact` is a slimmer card for #4–#10, so the page stays easy to scroll.
 */
export function TopProductCard({
  product,
  onOpen,
  compact = false,
}: {
  product: TrendProduct;
  onOpen: (id: string) => void;
  compact?: boolean;
}) {
  const color = rankColor(product.rank);
  const isFirst = product.rank === 1;

  if (compact) return <CompactCard product={product} onOpen={onOpen} color={color} />;

  return (
    <article
      className="group relative flex flex-col gap-4 rounded-3xl border-2 bg-[#111E21] p-4 transition-transform hover:-translate-y-1 sm:p-5 md:flex-row md:items-center"
      style={{ borderColor: color, boxShadow: `0 0 22px ${color}26` }}
    >
      {/* Rank + picture: side by side on every screen size */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <div
          className="flex size-12 shrink-0 sm:size-14 flex-col items-center justify-center rounded-2xl text-[#0D181B]"
          style={{ background: color }}
          aria-label={`Number ${product.rank}`}
        >
          <span className="text-[10px] font-bold uppercase leading-none">
            Top
          </span>
          <span className="text-xl font-black leading-none sm:text-2xl">
            {product.rank}
          </span>
        </div>

        <ProductImage
          src={product.image}
          alt={product.name}
          color={color}
          className="size-20 shrink-0"
        />
      </div>

      {/* Main info */}
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {isFirst && (
            <span className="rounded-full bg-[#00FF85] px-2.5 py-1 text-xs font-bold text-[#0D181B]">
              Best right now
            </span>
          )}
          <MovementBadge history={product.history} />
          {product.category && (
            <span className="text-xs text-gray-400">{product.category}</span>
          )}
        </div>
        <h3
          className="line-clamp-2 text-base font-semibold text-white sm:text-lg"
          title={product.name}
        >
          {product.name}
        </h3>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <span className="text-xl font-bold text-white">
            {formatPrice(product.price, product.currency)}
          </span>
          <Stars rating={product.rating} reviews={product.reviewCount} />
          {product.estSales != null && (
            <span className="text-sm text-gray-400">
              ~{formatNumber(product.estSales)} sold a month
            </span>
          )}
        </div>
      </div>

      {/* Score + actions */}
      <div className="w-full space-y-3 md:w-56 md:shrink-0">
        <TrendScoreBar score={product.trendScore} color={color} />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onOpen(product.id)}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#00EAFF] hover:text-[#00EAFF]"
          >
            See details <ChevronRight className="size-4" />
          </button>
          <SaveButton product={product} />
        </div>
      </div>
    </article>
  );
}

/** Slimmer card for #4–#10: same colour, picture, name, price and score in one row. */
function CompactCard({
  product,
  onOpen,
  color,
}: {
  product: TrendProduct;
  onOpen: (id: string) => void;
  color: string;
}) {
  return (
    <article
      className="flex items-center gap-3 rounded-2xl border bg-[#111E21] p-3 transition-colors hover:bg-[#152427] sm:gap-4"
      style={{ borderColor: `${color}99` }}
    >
      <div
        className="flex size-10 shrink-0 items-center justify-center rounded-xl text-lg font-black text-[#0D181B]"
        style={{ background: color }}
        aria-label={`Number ${product.rank}`}
      >
        {product.rank}
      </div>

      <div className="hidden shrink-0 sm:block">
        <ProductImage src={product.image} alt={product.name} color={color} className="size-12" />
      </div>

      <button
        type="button"
        onClick={() => onOpen(product.id)}
        className="min-w-0 flex-1 text-left"
        aria-label={`See details for ${product.name}`}
      >
        <h3 className="truncate text-sm font-semibold text-white sm:text-base" title={product.name}>
          {product.name}
        </h3>
        <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm">
          <span className="font-bold text-white">{formatPrice(product.price, product.currency)}</span>
          {product.rating != null && (
            <span className="text-gray-400">★ {product.rating.toFixed(1)}</span>
          )}
          <span className="hidden md:inline">
            <MovementBadge history={product.history} />
          </span>
        </div>
      </button>

      <div className="hidden w-24 shrink-0 text-right sm:block" title="Trend score (0–100)">
        <span className="text-lg font-bold" style={{ color }}>
          {Math.round(product.trendScore)}
        </span>
        <span className="text-xs text-gray-500">/100</span>
      </div>

      <button
        type="button"
        onClick={() => onOpen(product.id)}
        className="hidden items-center gap-1 rounded-xl border border-white/15 px-3 py-2 text-sm font-medium text-white transition-colors hover:border-[#00EAFF] hover:text-[#00EAFF] lg:flex"
      >
        Details <ChevronRight className="size-4" />
      </button>
      <SaveButton product={product} />
    </article>
  );
}
