/**
 * useAuth Hook
 * The current user lives in the React Query cache under ["auth", "me"].
 *
 * This website is for customers only. An admin session (for example from
 * the admin panel, which shares the login cookie) counts as logged out here,
 * and admins cannot sign in on this site. The admin session is left alone so
 * the admin panel keeps working.
 */

"use client";

import { useCallback } from "react";
import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { ME_QUERY_KEY } from "@/lib/api";
import { authService } from "@/services/auth.service";
import type { LoginRequest, User } from "@/types/auth.types";

/** Admins use the separate admin panel, never this website. */
export const isAdmin = (user: Pick<User, "role"> | null | undefined) => user?.role === "admin";

export function useCurrentUser() {
  return useQuery<User | null>({
    queryKey: ME_QUERY_KEY,
    queryFn: async () => {
      try {
        const user = await authService.getCurrentUser();
        return isAdmin(user) ? null : user;
      } catch (error) {
        // Not logged in (or banned) is a normal state, not an error.
        if (axios.isAxiosError(error) && [401, 403].includes(error.response?.status ?? 0)) {
          return null;
        }
        throw error;
      }
    },
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAuth() {
  const queryClient = useQueryClient();
  const { data: user, isLoading, isError } = useCurrentUser();

  const setUser = useCallback(
    (next: User | null) => queryClient.setQueryData(ME_QUERY_KEY, next),
    [queryClient],
  );

  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => authService.login(data),
    retry: false,
    onSuccess: (loggedIn) => setUser(isAdmin(loggedIn) ? null : loggedIn),
  });
  const logoutMutation = useMutation({ mutationFn: authService.logout, retry: false });
  const { mutateAsync: loginAsync } = loginMutation;
  const { mutateAsync: logoutAsync } = logoutMutation;

  const login = useCallback((data: LoginRequest) => loginAsync(data), [loginAsync]);

  const logout = useCallback(async () => {
    try {
      await logoutAsync();
    } finally {
      // Drop every cached query so no data from this account survives.
      queryClient.clear();
      setUser(null);
    }
  }, [queryClient, setUser, logoutAsync]);

  return {
    user: user ?? null,
    isAuthenticated: Boolean(user),
    isLoading,
    isError,
    login,
    logout,
    isLoggingIn: loginMutation.isPending,
    setUser,
  };
}
