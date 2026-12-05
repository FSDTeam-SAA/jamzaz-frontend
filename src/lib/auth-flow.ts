/**
 * Helpers shared by the auth pages.
 */

import type { User } from "@/types/auth.types";

/** Only same-site paths are allowed as ?next= targets (prevents open redirects). */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

/** The separate admin app (jamzaz-admin-dashboard). Empty when not configured. */
export const ADMIN_URL = (process.env.NEXT_PUBLIC_ADMIN_URL ?? "").replace(/\/+$/, "");

/** Where a user lands after logging in. Admins go to the admin app when it is configured. */
export function homePathFor(user: Pick<User, "role">, next?: string | null) {
  if (user.role === "admin" && ADMIN_URL) return `${ADMIN_URL}/dashboard`;
  const target = safeNextPath(next);
  return target && !target.startsWith("/admin") ? target : "/dashboard";
}

/** Go to a homePathFor() result: in-site paths use the router, the admin app needs a full page load. */
export function goTo(router: { replace: (href: string) => void }, href: string) {
  if (/^https?:\/\//.test(href)) window.location.assign(href);
  else router.replace(href);
}

// --- Password reset hand-off ---------------------------------------------------
// After the OTP is verified, the short-lived reset token is kept in
// sessionStorage (not the URL, so it never lands in history or logs).

export const RESET_KEY = "tb_password_reset";

export interface ResetSession {
  email: string;
  token: string;
}

export function saveResetSession(session: ResetSession) {
  sessionStorage.setItem(RESET_KEY, JSON.stringify(session));
}

export function parseResetSession(raw: string | null): ResetSession | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<ResetSession>;
    return value.email && value.token ? { email: value.email, token: value.token } : null;
  } catch {
    return null;
  }
}

export function clearResetSession() {
  sessionStorage.removeItem(RESET_KEY);
}

export function verifyOtpPath(email: string, purpose: "verify" | "reset") {
  return `/verify-otp?${new URLSearchParams({ email, purpose }).toString()}`;
}
