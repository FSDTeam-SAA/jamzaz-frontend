"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Minus, Search, X } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useSavedProducts } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import { formatPrice, formatTimeAgo } from "@/lib/format";
import { MARKETPLACES, MARKETPLACE_LIST } from "@/lib/marketplaces";
import type { MarketplaceId, SavedProduct } from "@/types/catalog.types";

import { AccessGate } from "./AccessGate";
import { EmptyState, PageHeader } from "./Bits";
import { ProductImage, SaveButton, TrendScoreBar } from "./ProductBits";
import { Pager } from "./Pager";
import { ProductDetailDialog } from "./ProductDetailDialog";
import { MarketplaceLogo } from "@/components/dashboard/trends/MarketplaceLogo";

const ACCENT = "#DF11EE";
const PAGE_SIZE = 6;

type SortId = "newest" | "price_drop" | "climbed" | "trend" | "name";
const SORT_OPTIONS: { id: SortId; label: string }[] = [
  { id: "newest", label: "Saved most recently" },
  { id: "price_drop", label: "Biggest price drop" },
  { id: "climbed", label: "Climbed the most" },
  { id: "trend", label: "Highest trend score" },
  { id: "name", label: "Name A–Z" },
];
const SORTERS: Record<SortId, (a: SavedProduct, b: SavedProduct) => number> = {
  newest: (a, b) =>
    new Date(b.savedAt).getTime() - new Date(a.savedAt).getTime(),
  price_drop: (a, b) => (a.priceChange ?? 0) - (b.priceChange ?? 0),
  climbed: (a, b) => (b.rankChange ?? 0) - (a.rankChange ?? 0),
  trend: (a, b) => (b.trendScore ?? 0) - (a.trendScore ?? 0),
  name: (a, b) => a.name.localeCompare(b.name),
};

function Change({
  label,
  from,
  to,
  diff,
  upIsGood,
  format,
}: {
  label: string;
  from: string;
  to: string;
  diff: number | null;
  upIsGood: boolean;
  format: (n: number) => string;
}) {
  const same = diff == null || diff === 0;
  const good = !same && diff! > 0 === upIsGood;
  const Icon = same ? Minus : diff! > 0 ? ArrowUp : ArrowDown;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0D181B]/60 p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="mt-1 text-sm text-gray-300">
        {from} → <b className="text-white">{to}</b>
      </p>
      <p
        className={`mt-1 flex items-center gap-1 text-xs font-medium ${same ? "text-gray-400" : good ? "text-[#00FF85]" : "text-red-400"}`}
      >
        <Icon className="size-3.5" />
        {same ? "No change" : format(Math.abs(diff!))}
      </p>
    </div>
  );
}

function SavedCard({
  item,
  onOpen,
}: {
  item: SavedProduct;
  onOpen: (id: string) => void;
}) {
  const mp = MARKETPLACES[item.marketplace];
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#111E21] p-5">
      <div className="flex gap-3">
        <ProductImage
          src={item.image}
          alt={item.name}
          color={ACCENT}
          className="size-16 shrink-0"
        />
        <div className="min-w-0 flex-1">
          <p
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: mp?.color }}
          >
            {mp && <MarketplaceLogo marketplace={mp} size={18} />}
            {item.platform}
            {item.category && (
              <span className="text-gray-500">· {item.category}</span>
            )}
          </p>
          <h3 className="mt-1 line-clamp-2 font-semibold text-white">
            {item.name}
          </h3>
          <p className="text-xs text-gray-500">
            Saved {formatTimeAgo(item.savedAt)}
          </p>
        </div>
        <SaveButton product={item} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Change
          label="Price since you saved it"
          from={formatPrice(item.savedPrice, item.currency)}
          to={formatPrice(item.price, item.currency)}
          diff={item.priceChange}
          upIsGood={false}
          format={(n) =>
            `${item.priceChange! > 0 ? "Up" : "Down"} ${formatPrice(n, item.currency)}`
          }
        />
        <Change
          label="Place since you saved it"
          from={item.savedRank != null ? `#${item.savedRank}` : "—"}
          to={item.salesRank != null ? `#${item.salesRank}` : "—"}
          diff={item.rankChange}
          upIsGood
          format={(n) =>
            `${item.rankChange! > 0 ? "Climbed" : "Dropped"} ${n} ${n === 1 ? "place" : "places"}`
          }
        />
      </div>

      <TrendScoreBar score={item.trendScore} color={ACCENT} />

      <button
        type="button"
        onClick={() => onOpen(item.id)}
        className="rounded-xl border border-white/15 py-2 text-sm font-medium text-white hover:border-[#00EAFF] hover:text-[#00EAFF]"
      >
        See details
      </button>
    </article>
  );
}

export function MyProductsView() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title="My Products"
        subtitle="Products you saved. See how their price and place changed since you saved them."
      />
      <AccessGate>{() => <MyProductsContent />}</AccessGate>
    </div>
  );
}

function MyProductsContent() {
  const { data, isLoading, error } = useSavedProducts();
  const [filter, setFilter] = useState<MarketplaceId | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortId>("newest");
  const [page, setPage] = useState(1);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-72 rounded-3xl" />
        ))}
      </div>
    );
  }
  if (error || !data)
    return (
      <EmptyState
        title="Could not load your products"
        text={getApiErrorMessage(error)}
      />
    );
  if (data.length === 0) {
    return (
      <EmptyState
        title="You have not saved any products yet"
        text="Open a Top 10 list and tap the heart on a product. It will show up here so you can follow it."
        action={
          <Link
            href="/dashboard/amazon"
            className="rounded-xl bg-[#00EAFF] px-5 py-2.5 font-semibold text-[#0D181B] hover:opacity-90"
          >
            Go to the Amazon Top 10
          </Link>
        }
      />
    );
  }

  const query = search.trim().toLowerCase();
  const filtered = data
    .filter((p) => filter === "all" || p.marketplace === filter)
    .filter(
      (p) =>
        !query ||
        p.name.toLowerCase().includes(query) ||
        (p.category ?? "").toLowerCase().includes(query),
    );
  const sorted = [...filtered].sort(SORTERS[sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const shown = sorted.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const chip = (active: boolean) =>
    `rounded-full border px-4 py-2 text-sm font-medium disabled:opacity-40 ${
      active
        ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF]"
        : "border-white/10 text-gray-300 hover:text-white"
    }`;
  const isFiltered = filter !== "all" || query !== "" || sort !== "newest";

  return (
    <>
      <div className="space-y-4 rounded-3xl border border-white/10 bg-[#111E21] p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search your products</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gray-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or category"
              className="h-11 w-full rounded-xl border border-white/15 bg-[#0D181B] pr-3 pl-10 text-sm text-white outline-none placeholder:text-gray-500 focus:border-[#00EAFF]"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-400">
            <span className="shrink-0">Sort by</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as SortId);
                setPage(1);
              }}
              className="h-11 w-full rounded-xl border border-white/15 bg-[#0D181B] px-3 text-sm text-white outline-none focus:border-[#00EAFF] md:w-56"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={filter === "all"}
            className={chip(filter === "all")}
            onClick={() => {
              setFilter("all");
              setPage(1);
            }}
          >
            All ({data.length})
          </button>
          {MARKETPLACE_LIST.map((mp) => {
            const count = data.filter((p) => p.marketplace === mp.id).length;
            return (
              <button
                key={mp.id}
                type="button"
                aria-pressed={filter === mp.id}
                className={chip(filter === mp.id)}
                onClick={() => {
                  setFilter(mp.id);
                  setPage(1);
                }}
                disabled={count === 0}
              >
                {mp.label} ({count})
              </button>
            );
          })}
          {isFiltered && (
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setSearch("");
                setSort("newest");
                setPage(1);
              }}
              className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-gray-400 hover:text-white"
            >
              <X className="size-4" /> Clear
            </button>
          )}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState
          title="Nothing matches"
          text="Try another word, or clear the filters to see all your saved products."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {shown.map((item) => (
            <SavedCard key={item.id} item={item} onOpen={setOpenId} />
          ))}
        </div>
      )}
      <Pager
        page={current}
        pages={pages}
        total={sorted.length}
        pageSize={PAGE_SIZE}
        onChange={setPage}
        noun="products"
      />
      <ProductDetailDialog productId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}
