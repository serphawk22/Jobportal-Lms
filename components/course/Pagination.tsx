"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import { ReadonlyURLSearchParams } from "next/navigation";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams: ReadonlyURLSearchParams;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  searchParams,
}: PaginationProps) {
  const pageUrl = useCallback(
    (page: number) => {
      const sp = new URLSearchParams(searchParams.toString());
      sp.set("page", String(page));
      return `${basePath}?${sp.toString()}`;
    },
    [basePath, searchParams]
  );

  const pages = useMemo(() => {
    const items: (number | "ellipsis")[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (
        i === 1 ||
        i === totalPages ||
        Math.abs(i - currentPage) <= 2
      ) {
        items.push(i);
      }
    }
    // Insert ellipsis markers
    const result: (number | "ellipsis")[] = [];
    for (let i = 0; i < items.length; i++) {
      if (i > 0 && items[i] !== (items[i - 1] as number) + 1) {
        result.push("ellipsis");
      }
      result.push(items[i]);
    }
    return result;
  }, [currentPage, totalPages]);

  if (totalPages <= 1) return null;

  const btnClass =
    "rounded-lg border border-gray-700 bg-gray-900/50 px-4 py-2 text-sm font-medium text-white transition hover:bg-gray-800";
  const activeClass =
    "rounded-lg border border-blue-600 bg-blue-600 px-4 py-2 text-sm font-medium text-white";

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2 sm:mt-12">
      {currentPage > 1 && (
        <Link href={pageUrl(currentPage - 1)} className={btnClass}>
          Previous
        </Link>
      )}

      {pages.map((p, idx) =>
        p === "ellipsis" ? (
          <span key={`e${idx}`} className="px-2 text-gray-500">
            ...
          </span>
        ) : (
          <Link
            key={p}
            href={pageUrl(p)}
            className={p === currentPage ? activeClass : btnClass}
          >
            {p}
          </Link>
        )
      )}

      {currentPage < totalPages && (
        <Link href={pageUrl(currentPage + 1)} className={btnClass}>
          Next
        </Link>
      )}
    </div>
  );
}
