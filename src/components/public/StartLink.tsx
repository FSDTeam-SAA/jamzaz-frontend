"use client";

/**
 * The main "start" button on public pages (Get Started, Start Free Trial,
 * Start Your Journey). New visitors go to sign up; someone already logged in
 * goes straight to their dashboard.
 */

import Link from "next/link";
import type { ComponentProps } from "react";

import { useCurrentUser } from "@/hooks/useAuth";

export function useStartHref() {
  const { data: user } = useCurrentUser();
  if (!user) return { href: "/signup", loggedIn: false };
  return { href: user.role === "admin" ? (process.env.NEXT_PUBLIC_ADMIN_URL ?? "/dashboard") : "/dashboard", loggedIn: true };
}

export function StartLink({ children, ...props }: Omit<ComponentProps<typeof Link>, "href">) {
  const { href } = useStartHref();
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}
