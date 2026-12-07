"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { motion } from "framer-motion";

import { useStartHref } from "@/components/public/StartLink";

type BillingCycle = "monthly" | "annual";

type Plan = {
  name: string;
  description: string;
  /** Price per billing cycle in GBP. null = price not decided yet. */
  prices: Record<BillingCycle, string> | null;
  features: string[];
  isPopular?: boolean;
  badge?: string;
};

const TRIAL_CTA = "Start 3-Day Free Trial";

const plans: Plan[] = [
  {
    name: "Basic",
    description:
      "See the overall Top 10 best-selling products on each marketplace.",
    prices: { monthly: "9.99", annual: "99" },
    features: [
      "Overall Top 10 products on Amazon",
      "Overall Top 10 products on eBay",
      "Overall Top 10 products on Walmart",
      "3D pie, bar and line charts",
      "Data updated every 48 hours",
    ],
  },
  {
    name: "Basic + Add-on",
    description:
      "Everything in Basic, plus Top 10 by category and tools to plan bulk buys.",
    prices: null,
    isPopular: true,
    badge: "Most features",
    features: [
      "Everything in Basic",
      "Top 10 products for each category",
      "Deeper charts",
      "Profit on bulk buys calculator",
    ],
  },
];

export function PricingSection() {
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");

  return (
    <section className="w-full py-24  text-white px-6">
      <div className="max-w-7xl mx-auto text-center">
        {/* Header */}
        <h2 className="text-4xl md:text-6xl font-bold mb-6">
          Simple, <span className="text-[#00D1FF]">Transparent</span> Pricing
        </h2>
        <p className="text-gray-400 max-w-2xl mx-auto mb-8">
          See the Top 10 best-selling products on Amazon, eBay and Walmart. Pick
          the plan that fits you.
        </p>

        {/* Free Trial Banner */}
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-[#00D1FF]/40 bg-[#00D1FF]/10 text-[#00D1FF] font-semibold mb-12">
          <span className="w-2 h-2 rounded-full bg-[#00D1FF] animate-pulse" />
          Every plan starts with a 3-day free trial, with full access
        </div>

        {/* Toggle Switch */}
        <div className="flex items-center justify-center gap-4 mb-16">
          <div className="bg-black border border-white/10 p-1 rounded-2xl flex relative">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`relative z-10 px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl text-base sm:text-lg font-semibold transition-all ${billingCycle === "monthly" ? "text-black" : "text-white"}`}
            >
              Monthly
              {billingCycle === "monthly" && (
                <motion.div
                  layoutId="toggle"
                  className="absolute inset-0 bg-white rounded-xl -z-10"
                />
              )}
            </button>
            <button
              onClick={() => setBillingCycle("annual")}
              className={`relative z-10 px-6 sm:px-8 py-2.5 sm:py-3 rounded-xl text-base sm:text-lg font-semibold transition-all ${billingCycle === "annual" ? "text-black" : "text-white"}`}
            >
              Annual
              {billingCycle === "annual" && (
                <motion.div
                  layoutId="toggle"
                  className="absolute inset-0 bg-white rounded-xl -z-10"
                />
              )}
            </button>
            {/* Annual saving badge */}
            <div className="absolute -top-3.5 -right-2 sm:-right-14 bg-[#00EAFF] text-black text-[11px] font-bold px-2 py-1 rounded-md shadow-lg whitespace-nowrap">
              2 months free
            </div>
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <PricingCard
              key={plan.name}
              plan={plan}
              billingCycle={billingCycle}
            />
          ))}
        </div>

        <p className="text-gray-500 text-sm mt-10">
          No free plan. After your 3-day trial, choose a plan to keep using
          TrendBurst. Prices in GBP. Secure payments by Stripe.
        </p>
      </div>
    </section>
  );
}

function PricingCard({
  plan,
  billingCycle,
}: {
  plan: Plan;
  billingCycle: BillingCycle;
}) {
  const start = useStartHref();
  return (
    <div
      className={`relative flex flex-col p-6 sm:p-8 rounded-[32px] border transition-all duration-500 ${
        plan.isPopular
          ? "bg-[#090E10] border-[#00D1FF] shadow-[0_0_40px_rgba(0,209,255,0.15)]"
          : "bg-black border-white/10"
      }`}
    >
      {/* Badge */}
      {plan.badge && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#00D1FF] text-black font-bold text-xs px-4 py-1.5 rounded-full shadow-[0_0_15px_rgba(0,209,255,0.5)]">
          {plan.badge}
        </div>
      )}

      <h3
        className={`text-2xl font-bold text-left mb-4 ${plan.isPopular ? "text-[#00D1FF]" : "text-white"}`}
      >
        {plan.name}
      </h3>
      <p className="text-gray-400 text-sm text-left mb-8">{plan.description}</p>

      <div className="flex flex-col items-start mb-8 min-h-[64px]">
        {plan.prices ? (
          <>
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold">
                £{plan.prices[billingCycle]}
              </span>
              <span className="text-gray-500 text-sm">
                {billingCycle === "monthly" ? "/month" : "/year"}
              </span>
            </div>
            <span className="text-gray-500 text-xs mt-2">
              {billingCycle === "monthly"
                ? `Or £${plan.prices.annual}/year (2 months free)`
                : "2 months free compared to monthly"}
            </span>
          </>
        ) : (
          <>
            <span className="text-3xl font-bold">Price coming soon</span>
            <span className="text-gray-500 text-xs mt-2">
              Add-on price will be announced soon
            </span>
          </>
        )}
      </div>

      <div className="space-y-4 mb-10 flex-grow text-left">
        {plan.features.map((feature) => (
          <div key={feature} className="flex items-start gap-3">
            <div className="mt-1 flex items-center justify-center w-5 h-5 rounded-md bg-[#00D1FF]/10 text-[#00D1FF]">
              <Check className="w-3 h-3 stroke-[3]" />
            </div>
            <span className="text-gray-300 text-sm">{feature}</span>
          </div>
        ))}
      </div>

      {/* Button Style */}
      <Link
        href={start.loggedIn ? "/dashboard/settings#plans" : "/signup"}
        className={`block w-full py-4 rounded-xl font-bold text-center transition-all ${
          plan.isPopular
            ? "bg-[#00D1FF] text-black hover:bg-[#00B8CC] shadow-[0_0_20px_rgba(0,209,255,0.3)]"
            : "bg-transparent border border-[#00D1FF]/40 text-[#00D1FF] hover:bg-[#00D1FF]/5"
        }`}
      >
        {start.loggedIn ? "Choose this plan" : TRIAL_CTA}
      </Link>
    </div>
  );
}
