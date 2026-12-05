"use client";

import { ReactNode, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { goTo, homePathFor } from "@/lib/auth-flow";
import type { UserRole } from "@/types/auth.types";

interface AuthGuardProps {
  /** Only this role may see the children; others are sent to their own home. */
  role?: UserRole;
  children: ReactNode;
}

export function AuthGuard({ role, children }: AuthGuardProps) {
  const { user, isLoading, isError } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const allowed = Boolean(user) && (!role || user?.role === role);

  useEffect(() => {
    if (isLoading || isError) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    } else if (role && user.role !== role) {
      goTo(router, homePathFor(user));
    }
  }, [isLoading, isError, user, role, router, pathname]);

  if (allowed) return <>{children}</>;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0D181B] p-6 text-center">
      {isError ? (
        <div className="space-y-3">
          <p className="text-white">Cannot reach the server.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-sm font-medium text-[#00EAFF] hover:underline"
          >
            Try again
          </button>
        </div>
      ) : (
        <Loader2 className="size-8 animate-spin text-[#00EAFF]" aria-label="Loading" />
      )}
    </div>
  );
}
