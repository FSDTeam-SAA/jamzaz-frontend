"use client";

import Link from "next/link";
import { Activity, Heart, Home, Settings, Trophy, type LucideIcon } from "lucide-react";

import { MARKETPLACE_LIST, type MarketplaceInfo } from "@/lib/marketplaces";
import { MarketplaceLogo } from "@/components/dashboard/trends/MarketplaceLogo";

interface NavItem {
  label: string;
  href: string;
  icon?: LucideIcon;
  marketplace?: MarketplaceInfo;
}

interface NavGroup {
  title?: string;
  items: NavItem[];
}

export const navGroups: NavGroup[] = [
  { items: [{ label: "Home", href: "/dashboard", icon: Home }] },
  {
    title: "Top 10 lists",
    items: MARKETPLACE_LIST.map((m) => ({ label: m.label, href: m.href, marketplace: m })),
  },
  {
    title: "Tools",
    items: [
      { label: "Compare the #1s", href: "/dashboard/compare", icon: Trophy },
      { label: "My Products", href: "/dashboard/my-products", icon: Heart },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Activity", href: "/dashboard/activity-logs", icon: Activity },
      { label: "Settings", href: "/dashboard/settings", icon: Settings },
    ],
  },
];

interface NavListProps {
  pathname: string;
  mobile?: boolean;
  onNavigate?: () => void;
}

export function NavList({ pathname, mobile = false, onNavigate }: NavListProps) {
  const isActive = (href: string) => (href === "/dashboard" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <div className="space-y-6">
      {navGroups.map((group, i) => (
        <div key={group.title ?? i}>
          {group.title && <p className="mb-2 px-4 text-xs font-semibold tracking-wider text-gray-500 uppercase">{group.title}</p>}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => mobile && onNavigate?.()}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl border-2 px-4 py-2.5 transition-all duration-200 ${
                      active
                        ? "border-[#00EAFF] bg-[#00EAFF]/5 text-[#00EAFF] shadow-[0_0_18px_rgba(0,234,255,0.25)]"
                        : "border-transparent text-gray-200 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.marketplace ? (
                      <MarketplaceLogo marketplace={item.marketplace} size={22} />
                    ) : (
                      Icon && <Icon size={20} className={active ? "drop-shadow-[0_0_8px_rgba(0,234,255,0.8)]" : ""} />
                    )}
                    <span className="font-medium whitespace-nowrap">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
