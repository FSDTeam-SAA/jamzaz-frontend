"use client";

import { ReactNode } from "react";
import { Loader2, Lock } from "lucide-react";

import { useAccess, useCatalogMeta } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import { formatTimeAgo } from "@/lib/format";
import type { Access } from "@/types/catalog.types";

import { PlanPicker } from "./PlanPicker";

/**
 * Shows product pages only to users in their trial or with a paid plan.
 * Everyone else sees the subscribe screen (hard paywall: no free users).
 */
export function AccessGate({ children }: { children: (access: Access) => ReactNode }) {
  const { data: billing, isLoading, error } = useAccess();

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-8 animate-spin text-[#00EAFF]" aria-label="Loading" />
      </div>
    );
  }
  if (error || !billing) {
    return <p className="py-20 text-center text-red-300">{getApiErrorMessage(error)}</p>;
  }
  if (!billing.access.hasAccess) return <Paywall />;
  return <>{children(billing.access)}</>;
}

function Paywall() {
  const { data: billing } = useAccess();
  const { data: meta } = useCatalogMeta();
  if (!billing) return null;
  const hadTrial = billing.access.hadTrial;

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-6 text-center">
      <div className="space-y-3">
        <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#00EAFF]/10">
          <Lock className="size-8 text-[#00EAFF]" />
        </div>
        <h1 className="text-3xl font-bold text-white">{hadTrial ? "Your free trial has ended" : "Subscribe to see trending products"}</h1>
        <p className="mx-auto max-w-xl text-gray-300">
          Pick a plan to keep seeing the Top 10 best-selling products on Amazon, eBay and Walmart.
          {meta?.lastRefreshedAt && <> The lists were last updated {formatTimeAgo(meta.lastRefreshedAt)}.</>}
        </p>
      </div>
      <div id="plans" className="text-left">
        <PlanPicker billing={billing} />
      </div>
    </div>
  );
}
