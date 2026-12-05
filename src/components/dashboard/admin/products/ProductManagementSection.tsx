"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { AdminPagination } from "@/components/dashboard/admin/shared/AdminPagination";
import { QueryError } from "@/components/dashboard/admin/shared/QueryError";
import { useAdminProducts } from "@/hooks/useAdmin";
import { cn } from "@/lib/utils";
import type { AdminProductRow } from "@/types/admin.types";
import { EditProductDialog } from "./EditProductDialog";
import { ProductTable } from "./ProductTable";

const PAGE_SIZE = 10;

export function ProductManagementSection() {
  const searchParams = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;
  const search = searchParams.get("search") ?? "";

  const { data, isLoading, isFetching, error, refetch } = useAdminProducts({ page, limit: PAGE_SIZE, search });
  const [editing, setEditing] = useState<AdminProductRow | null>(null);

  return (
    <section className="space-y-6 pt-2">
      <div className="space-y-2 px-1">
        <h2 className="text-2xl font-bold text-white sm:text-[32px]">Product Management</h2>
        <p className="text-sm text-gray-400">Manage product listings and platform classification.</p>
      </div>

      {error ? (
        <QueryError error={error} onRetry={() => refetch()} />
      ) : (
        <div
          className={cn(
            "overflow-hidden rounded-2xl border-2 border-white/25 bg-black transition-opacity",
            isFetching && !isLoading && "opacity-70",
          )}
        >
          <ProductTable products={data?.data ?? []} isLoading={isLoading} onEdit={setEditing} />
          {data && data.pagination.pages > 1 && (
            <AdminPagination pagination={data.pagination} summary="range" className="border-t border-white/10" />
          )}
          {data && data.pagination.pages <= 1 && <div className="h-6" aria-hidden />}
        </div>
      )}

      {editing && <EditProductDialog key={editing.id} product={editing} onClose={() => setEditing(null)} />}
    </section>
  );
}
