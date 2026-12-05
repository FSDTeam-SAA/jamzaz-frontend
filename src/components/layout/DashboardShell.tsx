"use client";

import { ReactNode, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu } from "lucide-react";

import { AuthGuard } from "@/components/auth/AuthGuard";
import { RealtimeSync } from "@/components/dashboard/RealtimeSync";
import { AccessBanner } from "@/components/dashboard/trends/Bits";
import { Sidebar } from "@/components/layout/Sidebar";

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AuthGuard>
    <RealtimeSync />
    {/* flex items-start is crucial for sticky to work correctly */}
    <div className="flex min-h-screen bg-[#0D181B] items-start">
      {/* Sidebar - Desktop is sticky top-0, Mobile is a fixed drawer */}
      <Sidebar
        isMobileOpen={isSidebarOpen}
        setIsMobileOpen={setIsSidebarOpen}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Mobile Header - Sticky only on mobile */}
        <header className="md:hidden flex items-center justify-between p-4 bg-[#1C292A] text-white sticky top-0 z-30 shadow-md">
          <Link href="/" aria-label="TrendBurst website home">
            <Image src={"/assets/svg_logo.svg"} width={120} height={48} alt="TrendBurst" className="h-auto w-[120px]" />
          </Link>
          <button
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open menu"
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <Menu size={24} />
          </button>
        </header>

        {/* Main Content Area - This will scroll while Sidebar stays fixed */}
        <main className="p-4 md:p-8 w-full min-h-screen">
          <AccessBanner />
          {children}
        </main>
      </div>
    </div>
    </AuthGuard>
  );
}