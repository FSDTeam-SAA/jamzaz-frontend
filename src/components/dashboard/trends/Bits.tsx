"use client";

import { useState } from "react";
import Link from "next/link";
import { Clock, Info, Lock, RefreshCw, Sparkles } from "lucide-react";

import { useAccess, useCatalogMeta } from "@/hooks/useCatalog";
import { formatTimeAgo, formatTimeUntil } from "@/lib/format";
import type { Category } from "@/types/catalog.types";

/** "Updated 5 hours ago · Next update in 2 days". */
export function RefreshStatus() {
  const { data: meta } = useCatalogMeta();
  if (!meta) return null;

  return (
    <div className="inline-flex flex-wrap items-center gap-x-4 gap-y-1 rounded-full border border-white/10 bg-[#111E21] px-4 py-2 text-sm text-gray-300">
      {meta.refreshing ? (
        <span className="flex items-center gap-2 text-[#00EAFF]">
          <RefreshCw className="size-4 animate-spin" /> Updating the lists now…
        </span>
      ) : (
        <span className="flex items-center gap-2">
          <RefreshCw className="size-4 text-[#00EAFF]" />
          Updated <b className="text-white">{formatTimeAgo(meta.lastRefreshedAt)}</b>
        </span>
      )}
      <span className="flex items-center gap-2">
        <Clock className="size-4 text-gray-400" />
        Next update <b className="text-white">{formatTimeUntil(meta.nextRefreshAt)}</b>
      </span>
    </div>
  );
}

/** Thin bar above every dashboard page while the trial runs or a plan is ending. */
export function AccessBanner() {
  const { data: billing } = useAccess();
  const access = billing?.access;
  if (!access || (access.state !== "trial" && access.state !== "ending")) return null;

  const days = access.daysLeft ?? 0;
  const left = days <= 1 ? "less than a day" : `${days} days`;
  const text =
    access.state === "trial"
      ? `Free trial: ${left} left. You can see everything until then.`
      : `Your plan ends in ${left}. After that the lists are locked.`;

  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-[#FFD60A]/40 bg-[#FFD60A]/10 px-4 py-3 text-sm text-[#FFE680] sm:flex-row sm:items-center">
      <Sparkles className="hidden size-5 shrink-0 sm:block" />
      <p className="flex-1">{text}</p>
      <Link
        href="/dashboard/settings#plans"
        className="rounded-xl bg-[#FFD60A] px-4 py-2 text-center font-semibold text-[#0D181B] hover:opacity-90"
      >
        {access.state === "trial" ? "Choose a plan" : "Renew"}
      </Link>
    </div>
  );
}

/** Page title with a one-line explanation under it. */
export function PageHeader({ title, subtitle, children }: { title: React.ReactNode; subtitle?: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{title}</h1>
        {subtitle && <p className="max-w-2xl text-gray-400">{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed border-white/15 px-6 py-14 text-center">
      <p className="text-lg font-semibold text-white">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-gray-400">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl border border-white/10 bg-[#111E21] px-4 py-3 text-sm text-gray-300">
      <Info className="mt-0.5 size-4 shrink-0 text-[#00EAFF]" />
      <span>{children}</span>
    </p>
  );
}

/**
 * "All categories" plus one chip per category. On the Basic plan the
 * category chips are locked and explain how to unlock them.
 */
export function CategoryPicker({
  categories,
  value,
  onChange,
  locked,
}: {
  categories: Category[];
  value: string;
  onChange: (slug: string) => void;
  locked: boolean;
}) {
  const [showUpsell, setShowUpsell] = useState(false);
  const chip = (active: boolean) =>
    `flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
      active ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF]" : "border-white/10 text-gray-300 hover:border-white/30 hover:text-white"
    }`;

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-gray-400">Show the Top 10 for:</p>
      {/* Phones: one row that scrolls sideways (the fade shows there is more). Bigger screens: chips wrap. */}
      <div className="-mr-4 flex gap-2 overflow-x-auto pr-8 pb-1 [mask-image:linear-gradient(to_right,black_80%,transparent)] sm:mr-0 sm:flex-wrap sm:overflow-visible sm:pr-0 sm:[mask-image:none]">
        <button type="button" aria-pressed={value === "all"} className={chip(value === "all")} onClick={() => onChange("all")}>
          All categories
        </button>
        {categories.map((c) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={value === c.slug}
            className={chip(value === c.slug)}
            onClick={() => (locked ? setShowUpsell(true) : onChange(c.slug))}
            aria-disabled={locked}
          >
            {locked && <Lock className="size-3.5" />}
            {c.name}
          </button>
        ))}
      </div>
      {locked && showUpsell && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#DF11EE]/40 bg-[#DF11EE]/10 px-4 py-3 text-sm text-[#F5B8FF] sm:flex-row sm:items-center">
          <Lock className="hidden size-5 shrink-0 sm:block" />
          <p className="flex-1">Top 10 lists for each category come with the Add-on. Your plan shows the Top 10 across all categories.</p>
          <Link href="/dashboard/settings#plans" className="rounded-xl bg-[#DF11EE] px-4 py-2 text-center font-semibold text-white hover:opacity-90">
            Get the Add-on
          </Link>
        </div>
      )}
    </div>
  );
}
