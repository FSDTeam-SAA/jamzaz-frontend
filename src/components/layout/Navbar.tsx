"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useStartHref } from "@/components/public/StartLink";
import logo from "../../../public/assets/svg_logo.svg";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQ", href: "/faq" },
];

const contactItem = { label: "Contact us", href: "/contact" };

export function Navbar() {
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const start = useStartHref();
  // The menu closes by itself when the page changes.
  const isOpen = openFor === pathname;
  const startLabel = start.loggedIn ? "Go to dashboard" : "Get Started";

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpenFor(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  const linkClass = (href: string) =>
    `relative py-1 text-base whitespace-nowrap transition-colors xl:text-lg ${
      isActive(href)
        ? "text-[#00EAFF] after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-[#00EAFF]"
        : "text-white hover:text-[#00EAFF]"
    }`;

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0D181B]/95 backdrop-blur"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-6 py-2">
          <div className="flex items-center gap-8 xl:gap-12">
            <Link href="/" className="shrink-0" aria-label="TrendBurst home">
              <Image src={logo} width={150} height={60} alt="TrendBurst" priority className="h-auto w-[132px] sm:w-[150px]" />
            </Link>

            <div className="hidden items-center gap-6 pt-5 lg:flex xl:gap-8">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={linkClass(item.href)} aria-current={isActive(item.href) ? "page" : undefined}>
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="hidden items-center gap-6 pt-5 lg:flex xl:gap-8">
            <Link href={contactItem.href} className={linkClass(contactItem.href)}>
              {contactItem.label}
            </Link>
            {!start.loggedIn && (
              <Link href="/login" className={linkClass("/login")}>
                Log in
              </Link>
            )}
            <Link
              href={start.href}
              className="rounded-xl bg-white px-5 py-2.5 font-semibold whitespace-nowrap text-black transition-colors hover:bg-[#00EAFF]"
            >
              {startLabel}
            </Link>
          </div>

          <button
            type="button"
            className="ml-auto rounded-lg p-2 text-[#00EAFF] hover:bg-white/5 lg:hidden"
            onClick={() => setOpenFor(isOpen ? null : pathname)}
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {isOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="pb-5 lg:hidden"
          >
            <div className="flex flex-col gap-1 border-t border-white/10 pt-3">
              {[...navItems, contactItem].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenFor(null)}
                  className={`rounded-lg px-3 py-3 text-base font-medium transition-colors ${
                    isActive(item.href) ? "bg-[#00EAFF]/10 text-[#00EAFF]" : "text-gray-200 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href={start.href}
                onClick={() => setOpenFor(null)}
                className="mt-3 rounded-xl bg-[#00EAFF] px-4 py-3 text-center font-semibold text-black"
              >
                {start.loggedIn ? "Go to dashboard" : "Start your free trial"}
              </Link>
              {!start.loggedIn && (
                <Link href="/login" onClick={() => setOpenFor(null)} className="rounded-xl px-4 py-3 text-center font-medium text-gray-300 hover:text-white">
                  Already have an account? <span className="text-[#00EAFF]">Log in</span>
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
}
