/**
 * Footer shown on public pages.
 */

"use client";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Instagram, Linkedin, Twitter, Youtube } from "lucide-react";

import logo from "../../../public/assets/svg_logo.svg";

// TODO(client): add the real social profile links; icons without a link are hidden.
const socialLinks = [
  { icon: Facebook, href: "", label: "Facebook" },
  { icon: Instagram, href: "", label: "Instagram" },
  { icon: Youtube, href: "", label: "YouTube" },
  { icon: Twitter, href: "", label: "X (Twitter)" },
  { icon: Linkedin, href: "", label: "LinkedIn" },
].filter((social) => social.href);

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "/features" },
      { label: "Pricing", href: "/pricing" },
      { label: "Start free trial", href: "/signup" },
      { label: "Log in", href: "/login" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact us", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy-policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black pt-14 pb-8">
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.3fr)_minmax(0,2fr)] md:gap-16">
          <div className="max-w-sm">
            <Link href="/" aria-label="TrendBurst home" className="inline-block">
              <Image src={logo} width={150} height={60} alt="TrendBurst" className="h-auto w-[150px]" />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-gray-400">
              Your number 1 e-commerce comparison site. See the Top 10 best-selling products on Amazon, eBay and Walmart,
              updated every 48 hours.
            </p>
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-400">
              <span className="size-1.5 rounded-full bg-[#FF9900]" />
              Powered by AWS
            </p>
            {socialLinks.length > 0 && (
              <div className="mt-6 flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="text-gray-300 transition-colors hover:text-[#00E5FF]"
                  >
                    <social.icon size={20} />
                  </a>
                ))}
              </div>
            )}
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-sm font-semibold tracking-wider text-white uppercase">{column.title}</h3>
                <ul className="mt-4 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-sm text-gray-400 transition-colors hover:text-[#00E5FF]">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-gray-500 sm:text-left">
          © {new Date().getFullYear()} TrendBurst. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
