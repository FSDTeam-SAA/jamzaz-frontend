"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";

import { formatNumber } from "@/lib/format";
import { rankColor } from "@/lib/marketplaces";
import type { TrendProduct } from "@/types/catalog.types";

import TrendLineChart from "./charts/TrendLineChart";

const TrendPie3D = dynamic(() => import("./charts/TrendPie3D"), { ssr: false, loading: () => <ChartLoading /> });
const TrendBars3D = dynamic(() => import("./charts/TrendBars3D"), { ssr: false, loading: () => <ChartLoading /> });

const ROTATE_MS = 5000;

function ChartLoading() {
  return <div className="h-full w-full animate-pulse rounded-2xl bg-white/5" />;
}

const VIEWS = [
  { id: "pie", title: "Share of sales", hint: "Bigger slice = sells more each month than the others in this Top 10." },
  { id: "bars", title: "Trend score (0–100)", hint: "Taller bar = hotter product. 100 is the hottest possible." },
  {
    id: "line",
    title: "Trend over the last updates",
    hint: "A line going up means interest is growing. Point at a product below to see only its line.",
  },
] as const;

/**
 * The three charts for a Top 10 list. They change every 5 seconds; hovering
 * pauses, and the tabs let the user pick one. Colours match the product cards.
 */
export function ChartCarousel({ items }: { items: TrendProduct[] }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [paused, setPaused] = useState(false);
  // Ten lines at once are a lot: pointing at (or tapping) a product in the
  // legend keeps its line bright and fades the rest. A tap pins it.
  const [hoverKey, setHoverKey] = useState<string | null>(null);
  const [pinnedKey, setPinnedKey] = useState<string | null>(null);
  // A pin from another list (e.g. after changing category) is ignored.
  const focusKey = hoverKey ?? (items.some((p) => p.id === pinnedKey) ? pinnedKey : null);
  const running = !paused && !hovering && !reduceMotion;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % VIEWS.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [running, index]);

  const data = items.map((p) => ({ label: `#${p.rank}`, value: p.trendScore, color: rankColor(p.rank) }));
  // The pie splits estimated monthly sales; trend scores in one Top 10 are often
  // close together, which would make every slice look the same.
  const hasSales = items.length > 0 && items.every((p) => p.estSales != null && p.estSales > 0);
  const totalSales = hasSales ? items.reduce((sum, p) => sum + (p.estSales ?? 0), 0) : 0;
  const pieData = hasSales
    ? items.map((p) => ({
        label: `#${p.rank}`,
        value: p.estSales ?? 0,
        color: rankColor(p.rank),
        display: `${Math.round(((p.estSales ?? 0) / totalSales) * 100)}% (~${formatNumber(p.estSales ?? 0)} a month)`,
      }))
    : data;
  const series = items.map((p) => ({
    key: p.id,
    label: `#${p.rank} ${p.name}`,
    color: rankColor(p.rank),
    history: p.history ?? [],
  }));
  const view = VIEWS[index];

  return (
    <section
      className="rounded-3xl border border-white/10 bg-[#111E21] p-4 sm:p-6"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      aria-label="Charts for this Top 10 list"
    >
      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {VIEWS.map((v, i) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setIndex(i)}
            className={`relative overflow-hidden rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              i === index
                ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF]"
                : "border-white/10 text-gray-300 hover:border-white/30 hover:text-white"
            }`}
          >
            {v.title}
            {i === index && running && (
              <motion.span
                key={`${index}-progress`}
                className="absolute bottom-0 left-0 h-0.5 bg-[#00EAFF]"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
              />
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-gray-400 hover:bg-white/5 hover:text-white"
          aria-label={paused ? "Play the chart slideshow" : "Pause the chart slideshow"}
        >
          {paused ? <Play className="size-3.5" /> : <Pause className="size-3.5" />}
          {paused ? "Play" : "Pause"}
        </button>
      </div>

      <p className="mt-3 text-sm text-gray-400">{view.id === "pie" && !hasSales ? "Bigger slice = higher trend score." : view.hint}</p>

      {/* Chart */}
      <div className="relative mt-2 h-72 sm:h-80">
        <AnimatePresence mode="wait">
          <motion.div
            key={view.id}
            className="absolute inset-0"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
          >
            {view.id === "pie" && <TrendPie3D data={pieData} />}
            {view.id === "bars" && <TrendBars3D data={data} />}
            {view.id === "line" && <TrendLineChart series={series} focusKey={focusKey} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Legend: same colours as the cards below */}
      <ul className="mt-4 grid grid-cols-1 gap-1 sm:grid-cols-2 lg:grid-cols-5">
        {items.map((p) => {
          const active = focusKey === p.id;
          return (
            <li key={p.id} className="min-w-0">
              <button
                type="button"
                onMouseEnter={() => setHoverKey(p.id)}
                onMouseLeave={() => setHoverKey(null)}
                onFocus={() => setHoverKey(p.id)}
                onBlur={() => setHoverKey(null)}
                onClick={() => setPinnedKey((key) => (key === p.id ? null : p.id))}
                aria-pressed={pinnedKey === p.id}
                className={`flex w-full min-w-0 items-center gap-2 rounded-lg px-2 py-1 text-left text-sm transition-colors ${
                  active ? "bg-white/10" : "hover:bg-white/5"
                } ${focusKey && !active ? "opacity-50" : ""}`}
              >
                <span className="size-3 shrink-0 rounded-full" style={{ background: rankColor(p.rank) }} />
                <span className="font-semibold" style={{ color: rankColor(p.rank) }}>
                  #{p.rank}
                </span>
                <span className="truncate text-gray-300" title={p.name}>
                  {p.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
