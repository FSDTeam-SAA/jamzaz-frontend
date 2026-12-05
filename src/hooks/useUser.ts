/**
 * useUser Hook
 * Read-only access to the current user (shares the cache with useAuth).
 */

"use client";

import { useCurrentUser } from "@/hooks/useAuth";

export function useUser() {
  const { data, isLoading, isError, error } = useCurrentUser();
  return { user: data ?? null, isLoading, isError, error };
}
