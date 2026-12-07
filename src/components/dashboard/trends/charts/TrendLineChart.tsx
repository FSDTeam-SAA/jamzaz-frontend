"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import type { HistoryPoint } from "@/types/catalog.types";

export interface LineSeries {
  key: string;
  label: string;
  color: string;
  history: HistoryPoint[];
}

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });

/**
 * One line per product over the last few updates. `field` picks what is
 * drawn: the trend score (default) or the price.
 */
export default function TrendLineChart({
  series,
  field = "trendScore",
  height = "100%",
  valueFormat = (v: number) => String(Math.round(v)),
  focusKey = null,
}: {
  series: LineSeries[];
  field?: "trendScore" | "price" | "rank";
  height?: number | `${number}%`;
  valueFormat?: (value: number) => string;
  /** When set, this line stays bright and the others fade (a Top 10 has many lines). */
  focusKey?: string | null;
}) {
  // Merge every product's history into rows keyed by update time.
  const rows = new Map<string, Record<string, number | string>>();
  for (const s of series) {
    for (const point of s.history) {
      const value = point[field];
      if (value == null) continue;
      const row = rows.get(point.at) ?? { at: point.at };
      row[s.key] = value;
      rows.set(point.at, row);
    }
  }
  const data = [...rows.values()].sort((a, b) => String(a.at).localeCompare(String(b.at)));

  if (data.length < 2) {
    return (
      <div className="flex h-full items-center justify-center px-6 text-center text-sm text-gray-400">
        The history line appears after the next data update.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 16, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
        <XAxis
          dataKey="at"
          tickFormatter={(v) => shortDate.format(new Date(v))}
          stroke="#6B7280"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#6B7280"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={44}
          reversed={field === "rank"}
          domain={field === "trendScore" ? [0, 100] : ["auto", "auto"]}
          tickFormatter={(v) => (field === "rank" ? `#${v}` : valueFormat(Number(v)))}
          allowDecimals={field !== "rank"}
        />
        <Tooltip
          contentStyle={{ background: "#1C292A", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10 }}
          labelStyle={{ color: "#fff" }}
          labelFormatter={(v) => shortDate.format(new Date(String(v)))}
          formatter={(value, name) => {
            const s = series.find((x) => x.key === name);
            const text = field === "rank" ? `#${value}` : valueFormat(Number(value));
            return [text, s?.label ?? String(name)];
          }}
        />
        {series.map((s) => {
          const faded = focusKey != null && focusKey !== s.key;
          return (
            <Line
              key={s.key}
              dataKey={s.key}
              stroke={s.color}
              strokeOpacity={faded ? 0.15 : 1}
              strokeWidth={focusKey === s.key ? 3.5 : 2.5}
              dot={faded ? false : { r: 3, fill: s.color }}
              activeDot={{ r: 5 }}
              connectNulls
              isAnimationActive
            />
          );
        })}
      </LineChart>
    </ResponsiveContainer>
  );
}
