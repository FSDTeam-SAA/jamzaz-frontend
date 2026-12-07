"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Heart, MousePointerClick, Trophy, X } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useOverview } from "@/hooks/useCatalog";
import { useUser } from "@/hooks/useUser";
import { getApiErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { MARKETPLACE_LIST, rankColor, trendLabel } from "@/lib/marketplaces";

import { AccessGate } from "./AccessGate";
import { EmptyState, PageHeader, RefreshStatus } from "./Bits";
import { ProductImage } from "./ProductBits";
import { MarketplaceLogo } from "@/components/dashboard/trends/MarketplaceLogo";

const HOWTO_KEY = "tb_hide_howto";
const HOWTO_EVENT = "tb-howto-change";

function subscribeHowto(onChange: () => void) {
  window.addEventListener(HOWTO_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(HOWTO_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

const STEPS = [
  { icon: MousePointerClick, title: "Pick a marketplace", text: "Amazon, eBay or Walmart. Each one has its own Top 10." },
  { icon: Trophy, title: "Read the Top 10", text: "#1 sells the best. Each product has its own colour, in the charts and on its card." },
  { icon: Heart, title: "Save what you like", text: "Tap the heart. My Products shows how its price and place change." },
];

function HowItWorks() {
  const hidden = useSyncExternalStore(subscribeHowto, () => localStorage.getItem(HOWTO_KEY) === "1", () => true);
  if (hidden) return null;

  return (
    <section className="relative rounded-3xl border border-[#00EAFF]/30 bg-[#00EAFF]/5 p-5 sm:p-6" aria-label="How TrendBurst works">
      <button
        type="button"
        onClick={() => {
          localStorage.setItem(HOWTO_KEY, "1");
          window.dispatchEvent(new Event(HOWTO_EVENT));
        }}
        className="absolute top-4 right-4 rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white"
        aria-label="Hide these tips"
      >
        <X className="size-5" />
      </button>
      <h2 className="font-semibold text-white">How it works, in 3 steps</h2>
      <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="flex gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#00EAFF] font-bold text-[#0D181B]">{i + 1}</span>
            <div>
              <p className="flex items-center gap-2 font-semibold text-white">
                <step.icon className="size-4 text-[#00EAFF]" /> {step.title}
              </p>
              <p className="mt-0.5 text-sm text-gray-400">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function HomeView() {
  const { user } = useUser();

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8">
      <PageHeader
        title={`Hi ${user?.firstName ?? "there"}`}
        subtitle="Here is what is selling best on Amazon, eBay and Walmart right now."
      >
        <RefreshStatus />
      </PageHeader>
      <HowItWorks />
      <AccessGate>{() => <HomeContent />}</AccessGate>
    </div>
  );
}

function HomeContent() {
  const { data, isLoading, error } = useOverview();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-80 rounded-3xl" />
        ))}
      </div>
    );
  }
  if (error || !data) return <EmptyState title="Could not load the lists" text={getApiErrorMessage(error)} />;

  return (
    <>
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">Choose a marketplace</h2>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {MARKETPLACE_LIST.map((mp) => {
            const list = data.marketplaces.find((m) => m.id === mp.id);
            const top = list?.items[0];
            return (
              <Link
                key={mp.id}
                href={mp.href}
                className="group flex flex-col rounded-3xl border border-white/10 bg-[#111E21] p-5 transition-all hover:-translate-y-1 hover:border-[#00EAFF]/60"
              >
                <div className="flex items-center gap-3">
                  <MarketplaceLogo marketplace={mp} size={48} />
                  <div>
                    <p className="text-lg font-bold text-white">{mp.label}</p>
                    <p className="text-sm text-gray-400">{list?.items.length ?? 0} trending products</p>
                  </div>
                </div>

                {top ? (
                  <div className="mt-5 flex-1 rounded-2xl border-2 p-4" style={{ borderColor: rankColor(1) }}>
                    <p className="text-xs font-bold tracking-wide uppercase" style={{ color: rankColor(1) }}>
                      #1 right now
                    </p>
                    <div className="mt-2 flex gap-3">
                      <ProductImage src={top.image} alt={top.name} color={rankColor(1)} className="size-14 shrink-0" />
                      <div className="min-w-0">
                        <p className="line-clamp-2 font-semibold text-white">{top.name}</p>
                        <p className="mt-1 text-sm text-gray-300">
                          {formatPrice(top.price, top.currency)} ·{" "}
                          <span style={{ color: trendLabel(top.trendScore).color }}>{trendLabel(top.trendScore).text}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="mt-5 flex-1 text-sm text-gray-400">No products yet. The list fills up after the next update.</p>
                )}

                <span className="mt-5 flex items-center gap-2 font-semibold text-[#00EAFF]">
                  See the {mp.label} Top 10 <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <Link
        href="/dashboard/compare"
        className="flex flex-col items-start gap-3 rounded-3xl border border-[#00FF85]/40 bg-[#00FF85]/5 p-5 transition-colors hover:border-[#00FF85] sm:flex-row sm:items-center"
      >
        <Trophy className="size-8 shrink-0 text-[#00FF85]" />
        <div className="flex-1">
          <p className="font-semibold text-white">Compare the #1 products side by side</p>
          <p className="text-sm text-gray-400">See which marketplace&apos;s best seller has the best rating, the most reviews and the highest trend score.</p>
        </div>
        <span className="flex items-center gap-2 font-semibold text-[#00FF85]">
          Compare <ArrowRight className="size-4" />
        </span>
      </Link>
    </>
  );
}
