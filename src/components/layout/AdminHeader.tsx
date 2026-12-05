"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Menu, Search } from "lucide-react";

import { ADMIN_SEARCHABLE_PATHS } from "./AdminNavItem";
import { HEADER_GRADIENT_STOPS, toCssGradient } from "./chart-gradients";

export interface AdminHeaderProps {
  onOpenMobileMenu?: () => void;
}

/**
 * On pages with a table (users / products / subscriptions) typing filters that
 * table via ?search=. Elsewhere, pressing Enter searches users.
 */
function HeaderSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isSearchablePage = ADMIN_SEARCHABLE_PATHS.includes(pathname);
  const urlValue = isSearchablePage ? (searchParams.get("search") ?? "") : "";

  const [value, setValue] = useState(urlValue);

  // Follow the URL (back/forward, page change, the page's own search box).
  useEffect(() => {
    setValue(urlValue);
  }, [urlValue]);

  useEffect(() => {
    if (!isSearchablePage || value === urlValue) return;
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value.trim()) params.set("search", value.trim());
      else params.delete("search");
      params.delete("page");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname);
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!isSearchablePage && value.trim()) {
      router.push(`/admin/users?search=${encodeURIComponent(value.trim())}`);
    }
  }

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full sm:w-80 lg:w-96">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-white/80" />
      <input
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search for anything"
        aria-label="Search"
        className="h-11 w-full rounded-lg border border-white/10 bg-[#1E0B2E]/80 pl-12 pr-4 text-sm text-white placeholder:text-white/80 outline-none backdrop-blur-sm transition focus:border-[#DF11EE]/60 focus:ring-2 focus:ring-[#DF11EE]/20"
      />
    </form>
  );
}

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden">
      {/* Gradient banner (cyan → violet → magenta, fading out to the right) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: toCssGradient(HEADER_GRADIENT_STOPS, "100deg") }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-r from-transparent from-60% to-[#0D181B]"
      />

      <div className="flex flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-10 lg:px-8 lg:pb-14">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-black/20 text-white backdrop-blur-sm lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <h1 className="text-2xl font-semibold text-white sm:text-3xl">Dashboard Overview</h1>
        </div>

        <Suspense fallback={<div className="h-11 w-full rounded-lg bg-black/20 sm:w-80 lg:w-96" />}>
          <HeaderSearch />
        </Suspense>
      </div>
    </header>
  );
}
