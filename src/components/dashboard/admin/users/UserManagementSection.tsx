"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { AdminPagination } from "@/components/dashboard/admin/shared/AdminPagination";
import { ConfirmDialog } from "@/components/dashboard/admin/shared/ConfirmDialog";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useAdminUsers, useSetUserBanned } from "@/hooks/useAdmin";
import { cn } from "@/lib/utils";
import type { AdminUserRow } from "@/types/admin.types";
import type { UserStatus } from "@/types/auth.types";
import { UserTable } from "./UserTable";

const PAGE_SIZE = 10;

export function UserManagementSection() {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";
  const status = (searchParams.get("status") as UserStatus | null) ?? undefined;

  const { data, isLoading, isFetching, error, refetch } = useAdminUsers({ page, limit: PAGE_SIZE, search, status });
  const setBanned = useSetUserBanned();
  const [userToBan, setUserToBan] = useState<AdminUserRow | null>(null);

  function handleToggle(user: AdminUserRow) {
    if (user.status === "suspended") {
      setBanned.mutate({ id: user.id, banned: false });
    } else {
      setUserToBan(user);
    }
  }

  return (
    <section className="space-y-5 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-2 px-1">
        <h2 className="text-xl font-semibold tracking-[0.12em] text-white sm:text-2xl">User activity</h2>
        {search && (
          <p className="text-sm text-gray-400">
            Results for <span className="text-white">“{search}”</span>
          </p>
        )}
      </div>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div
          className={cn(
            "overflow-hidden rounded-2xl border border-white/5 bg-[#0A0D0F] transition-opacity",
            isFetching && !isLoading && "opacity-70",
          )}
        >
          <UserTable users={data?.data ?? []} isLoading={isLoading} onToggleBan={handleToggle} />
          {data && data.pagination.total > 0 && (
            <AdminPagination pagination={data.pagination} summary="range" className="border-t border-white/5" />
          )}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(userToBan)}
        title={`Ban ${userToBan?.name ?? "user"}?`}
        description="They will be signed out right away and cannot log in until you unban them."
        confirmLabel="Ban user"
        isPending={setBanned.isPending}
        onOpenChange={(open) => !open && setUserToBan(null)}
        onConfirm={() => {
          if (!userToBan) return;
          setBanned.mutate({ id: userToBan.id, banned: true }, { onSettled: () => setUserToBan(null) });
        }}
      />
    </section>
  );
}
