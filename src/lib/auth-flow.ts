/**
 * Helpers shared by the auth pages.
 */

/** Only same-site paths are allowed as ?next= targets (prevents open redirects). */
export function safeNextPath(next: string | null | undefined) {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}

/**
 * Where someone lands after logging in: the ?next= page, else their dashboard.
 * This site is for customers only; the admin panel is a separate app and is
 * never linked from here.
 */
export function homePathFor(next?: string | null) {
  const target = safeNextPath(next);
  return target && !target.startsWith("/admin") ? target : "/dashboard";
}

/** Go to a path: in-site paths use the router, full URLs need a page load. */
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
