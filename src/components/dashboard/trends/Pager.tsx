"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

/** Page numbers to show: always first and last, the current page and its neighbours. */
function pageList(page: number, pages: number): (number | "…")[] {
  const wanted = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…");
    out.push(p);
  });
  return out;
}

/**
 * "Showing 1–10 of 42" with Previous / page numbers / Next. On phones only
 * Previous, "Page x of y" and Next are shown so it never overflows.
 */
export function Pager({
  page,
  pages,
  total,
  pageSize,
  onChange,
  disabled,
  noun = "items",
}: {
  page: number;
  pages: number;
  total: number;
  pageSize: number;
  onChange: (page: number) => void;
  disabled?: boolean;
  noun?: string;
}) {
  if (total === 0) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const button =
    "inline-flex h-10 min-w-10 items-center justify-center gap-1 rounded-xl border px-3 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="Pages" className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-sm text-gray-400">
        Showing <b className="text-white">{from}–{to}</b> of <b className="text-white">{total}</b> {noun}
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={`${button} border-white/15 text-gray-200 hover:border-[#00EAFF] hover:text-[#00EAFF]`}
            onClick={() => onChange(page - 1)}
            disabled={disabled || page <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft className="size-4" /> <span className="hidden sm:inline">Previous</span>
          </button>
          <span className="px-2 text-sm text-gray-300 sm:hidden">
            Page {page} of {pages}
          </span>
          <div className="hidden items-center gap-1.5 sm:flex">
            {pageList(page, pages).map((p, i) =>
              p === "…" ? (
                <span key={`gap-${i}`} className="px-1 text-gray-500">
                  …
                </span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => onChange(p)}
                  disabled={disabled}
                  aria-current={p === page ? "page" : undefined}
                  className={`${button} ${
                    p === page ? "border-[#00EAFF] bg-[#00EAFF]/10 text-[#00EAFF]" : "border-white/10 text-gray-300 hover:border-white/30 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ),
            )}
          </div>
          <button
            type="button"
            className={`${button} border-white/15 text-gray-200 hover:border-[#00EAFF] hover:text-[#00EAFF]`}
            onClick={() => onChange(page + 1)}
            disabled={disabled || page >= pages}
            aria-label="Next page"
          >
            <span className="hidden sm:inline">Next</span> <ChevronRight className="size-4" />
          </button>
        </div>
      )}
    </nav>
  );
}
