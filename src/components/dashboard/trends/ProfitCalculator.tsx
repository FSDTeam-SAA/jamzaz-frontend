"use client";

import { useState } from "react";
import Link from "next/link";
import { Calculator, Lock } from "lucide-react";

import { formatPrice } from "@/lib/format";
import type { MarketplaceId, TrendProduct } from "@/types/catalog.types";

/** Typical seller fee per marketplace, as a starting point the user can change. */
const DEFAULT_FEE: Record<MarketplaceId, number> = { amazon: 15, ebay: 13, walmart: 15 };

function NumberField({
  id,
  label,
  hint,
  value,
  onChange,
  prefix,
  suffix,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="text-sm font-medium text-gray-200">{label}</span>
      <div className="mt-1 flex items-center rounded-xl border border-white/15 bg-[#0D181B] focus-within:border-[#00EAFF]">
        {prefix && <span className="pl-3 text-gray-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min="0"
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-transparent px-3 py-2 text-white outline-none"
        />
        {suffix && <span className="pr-3 text-gray-400">{suffix}</span>}
      </div>
      {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
    </label>
  );
}

/**
 * "Profit on bulk buys": the user enters what they pay per unit and how many
 * they buy; we show what they keep after the marketplace fee.
 */
export function ProfitCalculator({ product, locked }: { product: TrendProduct; locked: boolean }) {
  const currency = product.currency || "GBP";
  const symbol = currency === "USD" ? "$" : "£";
  const [cost, setCost] = useState("");
  const [units, setUnits] = useState("100");
  const [sell, setSell] = useState(product.price != null ? String(product.price) : "");
  const [fee, setFee] = useState(String(DEFAULT_FEE[product.marketplace] ?? 15));
  const [extra, setExtra] = useState("0");

  if (locked) {
    return (
      <div className="rounded-2xl border border-[#DF11EE]/40 bg-[#DF11EE]/5 p-5 text-center">
        <Lock className="mx-auto size-6 text-[#F07CFF]" />
        <p className="mt-2 font-semibold text-white">Profit calculator is part of the Add-on</p>
        <p className="mt-1 text-sm text-gray-400">See how much you would make buying this product in bulk.</p>
        <Link href="/dashboard/settings#plans" className="mt-3 inline-block text-sm font-semibold text-[#F07CFF] hover:underline">
          See plans
        </Link>
      </div>
    );
  }

  const n = (v: string) => (Number.isFinite(parseFloat(v)) ? parseFloat(v) : 0);
  const sellPrice = n(sell);
  const feePerUnit = (sellPrice * n(fee)) / 100;
  const perUnit = sellPrice - feePerUnit - n(cost) - n(extra);
  const qty = Math.max(Math.floor(n(units)), 0);
  const total = perUnit * qty;
  const margin = sellPrice > 0 ? (perUnit / sellPrice) * 100 : 0;
  const ready = n(cost) > 0 && sellPrice > 0 && qty > 0;
  const good = perUnit >= 0;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0D181B]/60 p-5">
      <h4 className="flex items-center gap-2 font-semibold text-white">
        <Calculator className="size-5 text-[#00EAFF]" /> Profit on a bulk buy
      </h4>
      <p className="mt-1 text-sm text-gray-400">Fill in your own numbers. Nothing here is saved or shared.</p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <NumberField id="pc-cost" label="You pay per unit" prefix={symbol} value={cost} onChange={setCost} hint="Your supplier's price" />
        <NumberField id="pc-units" label="How many units" value={units} onChange={setUnits} />
        <NumberField id="pc-sell" label="You sell each for" prefix={symbol} value={sell} onChange={setSell} hint="Starts at today's price" />
        <NumberField id="pc-fee" label="Marketplace fee" suffix="%" value={fee} onChange={setFee} hint="A typical fee. Check your seller account." />
        <NumberField id="pc-extra" label="Shipping and other costs per unit" prefix={symbol} value={extra} onChange={setExtra} />
      </div>

      <div className={`mt-5 rounded-2xl border p-4 ${!ready ? "border-white/10" : good ? "border-[#00FF85]/50 bg-[#00FF85]/5" : "border-red-500/50 bg-red-500/5"}`}>
        {!ready ? (
          <p className="text-sm text-gray-400">Enter what you pay per unit to see your profit.</p>
        ) : (
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div>
              <dt className="text-xs text-gray-400">Profit per unit</dt>
              <dd className={`text-lg font-bold ${good ? "text-[#00FF85]" : "text-red-400"}`}>{formatPrice(perUnit, currency)}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Total profit ({qty.toLocaleString("en-GB")} units)</dt>
              <dd className={`text-lg font-bold ${good ? "text-[#00FF85]" : "text-red-400"}`}>{formatPrice(total, currency)}</dd>
            </div>
            <div>
              <dt className="text-xs text-gray-400">Margin</dt>
              <dd className="text-lg font-bold text-white">{margin.toFixed(0)}%</dd>
            </div>
          </dl>
        )}
        {ready && !good && <p className="mt-2 text-center text-xs text-red-300">At these numbers you would lose money on each unit.</p>}
      </div>
    </div>
  );
}
