"use client";

import { useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { useCatalogMeta, useTopList } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import { MARKETPLACES } from "@/lib/marketplaces";
import type { Access, MarketplaceId } from "@/types/catalog.types";

import { AccessGate } from "./AccessGate";
import { CategoryPicker, EmptyState, Note, PageHeader, RefreshStatus } from "./Bits";
import { ChartCarousel } from "./ChartCarousel";
import { ProductDetailDialog } from "./ProductDetailDialog";
import { TopProductCard } from "./TopProductCard";
import { MarketplaceLogo } from "@/components/dashboard/trends/MarketplaceLogo";

export function MarketplaceView({ marketplace }: { marketplace: MarketplaceId }) {
  return <AccessGate>{(access) => <MarketplaceContent marketplace={marketplace} access={access} />}</AccessGate>;
}

function MarketplaceContent({ marketplace, access }: { marketplace: MarketplaceId; access: Access }) {
  const info = MARKETPLACES[marketplace];
  const [category, setCategory] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const { data: meta } = useCatalogMeta();
  const { data: list, isLoading, error } = useTopList(marketplace, category);

  const categoryName = category === "all" ? null : meta?.categories.find((c) => c.slug === category)?.name;
  const items = list?.items ?? [];
  const openRank = items.find((p) => p.id === openId)?.rank;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <MarketplaceLogo marketplace={info} size={44} />
            {info.label} Top 10
          </span>
        }
        subtitle={`The 10 best-selling products on ${info.label}${categoryName ? ` in ${categoryName}` : ""} right now. #1 is selling the best.`}
      >
        <RefreshStatus />
      </PageHeader>

      {info.note && <Note>{info.note}</Note>}

      {meta && (
        <CategoryPicker categories={meta.categories} value={category} onChange={setCategory} locked={!access.categoryAccess} />
      )}

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-96 w-full rounded-3xl" />
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-3xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState title="Could not load this list" text={getApiErrorMessage(error)} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No products here yet"
          text="The lists fill up after the first data update. Please check back a little later."
        />
      ) : (
        <>
          <ChartCarousel items={items} />

          <section className="space-y-4" aria-label={`${info.label} Top 10 products`}>
            <h2 className="text-xl font-bold text-white">The Top 10, from best to tenth</h2>
            {/* #1–#3 get the big cards; #4–#10 a slimmer row so the page stays short. */}
            {items.slice(0, 3).map((product) => (
              <TopProductCard key={product.id} product={product} onOpen={setOpenId} />
            ))}
            {items.length > 3 && (
              <div className="space-y-2 pt-2">
                {items.slice(3).map((product) => (
                  <TopProductCard key={product.id} product={product} onOpen={setOpenId} compact />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <ProductDetailDialog productId={openId} rank={openRank} onClose={() => setOpenId(null)} />
    </div>
  );
}
