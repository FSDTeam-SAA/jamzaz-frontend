"use client";

import { useEffect } from "react";
import { CreditCard, Loader2 } from "lucide-react";

import { useAccess } from "@/hooks/useCatalog";
import { getApiErrorMessage } from "@/lib/api";
import type { Access } from "@/types/catalog.types";

import { PlanPicker } from "./PlanPicker";

const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function describe(access: Access) {
  const until = access.endsAt ? longDate.format(new Date(access.endsAt)) : null;
  const days = access.daysLeft ?? 0;
  const left = days <= 1 ? "less than a day" : `${days} days`;

  switch (access.state) {
    case "admin":
      return { title: "Admin account", text: "You can see everything.", color: "#00EAFF" };
    case "trial":
      return { title: "Free trial", text: `${left} left${until ? `, until ${until}` : ""}. You can see everything, including categories.`, color: "#FFD60A" };
    case "active":
      return {
        title: access.planLabel ?? "Active plan",
        text: `Paid ${access.billingCycle === "annual" ? "yearly" : "monthly"}.${until ? ` Renews on ${until}.` : ""}`,
        color: "#00FF85",
      };
    case "ending":
      return { title: `${access.planLabel ?? "Plan"} (cancelled)`, text: `You keep access until ${until}.`, color: "#FFD60A" };
    default:
      return { title: "No active plan", text: "Choose a plan below to see the trending products again.", color: "#F87171" };
  }
}

/** Current plan in plain words, plus the plans to pick from. */
export function SubscriptionPanel() {
  const { data: billing, isLoading, error } = useAccess();

  // Links like /dashboard/settings#plans: scroll once the plans have loaded.
  useEffect(() => {
    if (billing && window.location.hash === "#plans") {
      document.getElementById("plans")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [billing]);

  if (isLoading) return <Loader2 className="mx-auto size-6 animate-spin text-[#00EAFF]" />;
  if (error || !billing) return <p className="text-red-300">{getApiErrorMessage(error)}</p>;

  const status = describe(billing.access);
  const canManage = billing.portalUrl && (billing.access.state === "active" || billing.access.state === "ending");

  return (
    <section className="space-y-6" aria-labelledby="subscription-title">
      <div className="rounded-3xl border-2 bg-[#111E21] p-6" style={{ borderColor: status.color }}>
        <h2 id="subscription-title" className="flex items-center gap-2 text-sm font-medium text-gray-400">
          <CreditCard className="size-4" /> Your subscription
        </h2>
        <p className="mt-2 text-2xl font-bold" style={{ color: status.color }}>
          {status.title}
        </p>
        <p className="mt-1 text-gray-300">{status.text}</p>
        {canManage && (
          <a
            href={billing.portalUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block rounded-xl border border-white/20 px-4 py-2 text-sm font-medium text-white hover:border-[#00EAFF] hover:text-[#00EAFF]"
          >
            Manage or cancel (Stripe)
          </a>
        )}
      </div>

      {billing.access.state !== "admin" && (
        <div id="plans" className="scroll-mt-6 space-y-4">
          <h2 className="text-xl font-bold text-white">Plans</h2>
          <PlanPicker billing={billing} />
        </div>
      )}
    </section>
  );
}
