"use client";

import { useState } from "react";
import { Activity, CreditCard, Eye, Heart, HeartOff, KeyRound, LogIn, MailCheck, Sparkles, UserPlus, type LucideIcon } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { useMyActivity } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import { MARKETPLACES } from "@/lib/marketplaces";
import type { ActivityItem, ActivityType } from "@/types/catalog.types";

import { EmptyState, PageHeader } from "./Bits";
import { Pager } from "./Pager";

const ICONS: Record<string, { icon: LucideIcon; color: string }> = {
  signup: { icon: UserPlus, color: "#00EAFF" },
  login: { icon: LogIn, color: "#9CA3AF" },
  email_verified: { icon: MailCheck, color: "#00FF85" },
  password_reset: { icon: KeyRound, color: "#FFD60A" },
  password_changed: { icon: KeyRound, color: "#FFD60A" },
  view_product: { icon: Eye, color: "#00EAFF" },
  save_product: { icon: Heart, color: "#DF11EE" },
  unsave_product: { icon: HeartOff, color: "#9CA3AF" },
  subscription_updated: { icon: CreditCard, color: "#00FF85" },
  payment_received: { icon: CreditCard, color: "#00FF85" },
  trial_started: { icon: Sparkles, color: "#FFD60A" },
};

const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

function dayLabel(iso: string) {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date(Date.now() - 86_400_000);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return dayFormat.format(date);
}

function groupByDay(items: ActivityItem[]) {
  const groups: { day: string; items: ActivityItem[] }[] = [];
  for (const item of items) {
    const day = dayLabel(item.createdAt);
    const last = groups[groups.length - 1];
    if (last?.day === day) last.items.push(item);
    else groups.push({ day, items: [item] });
  }
  return groups;
}

const FILTERS: { id: ActivityType | "all"; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "products", label: "Products" },
  { id: "account", label: "Account" },
  { id: "billing", label: "Plan & payments" },
];
const PAGE_SIZE = 20;

export function ActivityView() {
  const [page, setPage] = useState(1);
  const [type, setType] = useState<ActivityType | "all">("all");
  const { data, isLoading, error, isFetching } = useMyActivity(page, type === "all" ? undefined : type);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <PageHeader title="Activity" subtitle="Everything you did in your account, newest first." />

      <div role="tablist" aria-label="Show" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={type === f.id}
            onClick={() => {
              setType(f.id);
              setPage(1);
            }}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
              type === f.id ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF]" : "border-white/10 text-gray-300 hover:border-white/30 hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : error || !data ? (
        <EmptyState title="Could not load your activity" text={getApiErrorMessage(error)} />
      ) : data.data.length === 0 ? (
        <EmptyState
          title="Nothing here yet"
          text={type === "all" ? "When you view or save products, it shows up here." : "Nothing of this kind yet. Try another filter."}
        />
      ) : (
        <>
          {groupByDay(data.data).map((group) => (
            <section key={group.day} className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-400">{group.day}</h2>
              <ul className="divide-y divide-white/5 rounded-2xl border border-white/10 bg-[#111E21]">
                {group.items.map((item) => {
                  const { icon: Icon, color } = ICONS[item.action] ?? { icon: Activity, color: "#9CA3AF" };
                  return (
                    <li key={item.id} className="flex items-center gap-3 px-4 py-3">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-full" style={{ background: `${color}1f` }}>
                        <Icon className="size-4" style={{ color }} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-white">{item.text}</p>
                        {item.productName && (
                          <p className="truncate text-xs text-gray-400">
                            {item.productName}
                            {item.marketplace && ` · ${MARKETPLACES[item.marketplace]?.label ?? item.marketplace}`}
                          </p>
                        )}
                      </div>
                      <time className="shrink-0 text-xs text-gray-500" dateTime={item.createdAt}>
                        {timeFormat.format(new Date(item.createdAt))}
                      </time>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          <Pager
            page={page}
            pages={data.pagination.pages}
            total={data.pagination.total}
            pageSize={PAGE_SIZE}
            onChange={(p) => {
              setPage(p);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            disabled={isFetching}
            noun="entries"
          />
        </>
      )}
    </div>
  );
}
