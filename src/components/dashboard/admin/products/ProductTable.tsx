"use client";

import { SquarePen } from "lucide-react";

import type { AdminProductRow } from "@/types/admin.types";

const HEADERS = ["Product Name", "Category", "Platform", "Action"];

function CategoryChip({ category }: { category: string | null }) {
  if (!category) return <span className="text-xs text-gray-500">Uncategorised</span>;
  return (
    <span className="inline-flex whitespace-nowrap rounded-md border border-[#00EAFF]/80 px-2 py-1.5 text-[11px] font-medium text-[#00EAFF]">
      {category}
    </span>
  );
}

function EditButton({ product, onEdit }: { product: AdminProductRow; onEdit: (product: AdminProductRow) => void }) {
  return (
    <button
      type="button"
      onClick={() => onEdit(product)}
      aria-label={`Edit ${product.name}`}
      className="inline-flex items-center gap-2 rounded-md px-1.5 py-1 text-base font-medium text-[#00EAFF] transition hover:bg-[#00EAFF]/10 sm:text-lg"
    >
      <SquarePen className="size-5" />
      Edit
    </button>
  );
}

interface ProductTableProps {
  products: AdminProductRow[];
  isLoading: boolean;
  onEdit: (product: AdminProductRow) => void;
}

export function ProductTable({ products, isLoading, onEdit }: ProductTableProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 p-6" aria-hidden>
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="h-10 animate-pulse rounded-lg bg-white/5" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <p className="px-6 py-14 text-center text-sm text-gray-400">No products found.</p>;
  }

  return (
    <>
      {/* Desktop / tablet: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[680px] text-left">
          <thead className="bg-[#0B1C1D]">
            <tr>
              {HEADERS.map((header, index) => (
                <th
                  key={header}
                  scope="col"
                  className={`whitespace-nowrap px-6 py-7 text-lg font-semibold text-gray-400 lg:px-11 lg:text-xl ${
                    index === HEADERS.length - 1 ? "text-right" : ""
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="[&_tr:first-child_td]:pt-7">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-white/[0.02]">
                <td className="px-6 py-3.5 text-base text-white lg:px-11 lg:text-lg">{product.name}</td>
                <td className="px-6 py-3.5 lg:px-11">
                  <CategoryChip category={product.category} />
                </td>
                <td className="whitespace-nowrap px-6 py-3.5 text-base text-white lg:px-11 lg:text-lg">{product.platform}</td>
                <td className="px-6 py-3.5 text-right lg:px-11">
                  <EditButton product={product} onEdit={onEdit} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <ul className="divide-y divide-white/10 md:hidden">
        {products.map((product) => (
          <li key={product.id} className="flex items-center justify-between gap-3 p-4">
            <div className="min-w-0 space-y-2">
              <p className="font-medium text-white">{product.name}</p>
              <div className="flex flex-wrap items-center gap-2">
                <CategoryChip category={product.category} />
                <span className="text-sm text-gray-300">{product.platform}</span>
              </div>
            </div>
            <EditButton product={product} onEdit={onEdit} />
          </li>
        ))}
      </ul>
    </>
  );
}
