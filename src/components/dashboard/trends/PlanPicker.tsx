"use client";

import { useState } from "react";
import { Check } from "lucide-react";

import { formatCurrency } from "@/lib/format";
import type { BillingInfo, PlanId } from "@/types/catalog.types";

const PLAN_COLOR: Record<PlanId, string> = { basic: "#00EAFF", basic_addon: "#DF11EE" };

/** Monthly / yearly switch and the two plans, with the user's Stripe links. */
export function PlanPicker({ billing }: { billing: BillingInfo }) {
  const [cycle, setCycle] = useState<"monthly" | "annual">("monthly");
  const current = billing.access.state === "active" || billing.access.state === "ending" ? billing.access.plan : null;

  return (
    <div className="space-y-5">
      <div className="mx-auto flex w-fit rounded-full border border-white/10 bg-[#0D181B] p-1" role="radiogroup" aria-label="Billing period">
        {(["monthly", "annual"] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={cycle === c}
            onClick={() => setCycle(c)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              cycle === c ? "bg-[#00EAFF] text-[#0D181B]" : "text-gray-300 hover:text-white"
            }`}
          >
            {c === "monthly" ? "Pay monthly" : "Pay yearly (save more)"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {billing.plans.map((plan) => {
          const color = PLAN_COLOR[plan.id];
          const pence = plan.prices[cycle];
          const link = plan.links[cycle];
          const isCurrent = current === plan.id;

          return (
            <div
              key={plan.id}
              className="flex flex-col rounded-3xl border-2 bg-[#111E21] p-6"
              style={{ borderColor: color, boxShadow: `0 0 20px ${color}26` }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold" style={{ color }}>
                  {plan.label}
                </h3>
                {isCurrent && <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-white">Your plan</span>}
              </div>

              <p className="mt-3 text-3xl font-black text-white">
                {pence != null ? formatCurrency(pence / 100, billing.currency) : "Price coming soon"}
                {pence != null && <span className="text-base font-medium text-gray-400">/{cycle === "monthly" ? "month" : "year"}</span>}
              </p>

              <ul className="mt-5 flex-1 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-200">
                    <Check className="mt-0.5 size-4 shrink-0" style={{ color }} /> {f}
                  </li>
                ))}
              </ul>

              {isCurrent ? (
                <p className="mt-6 rounded-xl border border-white/10 py-3 text-center text-sm text-gray-300">You are on this plan</p>
              ) : link && pence != null ? (
                <a
                  href={link}
                  className="mt-6 rounded-xl py-3 text-center font-semibold text-[#0D181B] transition-opacity hover:opacity-90"
                  style={{ background: color }}
                >
                  Subscribe to {plan.label}
                </a>
              ) : (
                <p className="mt-6 rounded-xl border border-dashed border-white/20 py-3 text-center text-sm text-gray-400">
                  Online payment opens soon
                </p>
              )}
            </div>
          );
        })}
      </div>
      <p className="text-center text-xs text-gray-500">Secure payment by Stripe. Cancel any time.</p>
    </div>
  );
}
