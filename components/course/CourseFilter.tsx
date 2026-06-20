"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, ReadonlyURLSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategoryData } from "@/lib/course-queries";

interface CourseFilterProps {
  categories: CategoryData[];
  searchParams: ReadonlyURLSearchParams;
}

const levels = ["Beginner", "Intermediate", "Advanced"];
const ratingOptions = [4, 3, 2, 1];

const priceOptions = [
  { label: "Free", value: "free" },
  { label: "Paid", value: "paid" },
];

const sortOptions = [
  { label: "Newest", value: "newest" },
  { label: "Most Popular", value: "popular" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Highest Rated", value: "rating" },
];

function FilterGroup({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-white/5 pb-4 last:border-0 last:pb-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-2 text-sm font-semibold text-white/80 transition hover:text-white"
      >
        {title}
        <ChevronDown className={cn("h-4 w-4 text-white/40 transition", open && "rotate-180")} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="space-y-1 pt-2">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CourseFilter({ categories, searchParams }: CourseFilterProps) {
  const pathname = usePathname();
  const hasAnyFilter = Array.from(searchParams.keys()).some((k) => k !== "sort");

  function buildUrl(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v === null) params.delete(k);
      else params.set(k, v);
    });
    params.delete("page");
    const qs = params.toString();
    return `${pathname}${qs ? `?${qs}` : ""}`;
  }

  function isActive(key: string, value: string) {
    return searchParams.get(key) === value;
  }

  const currentCategory = searchParams.get("category");

  return (
    <div className="space-y-1">
      {/* Categories */}
      <FilterGroup title="Categories">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={buildUrl(currentCategory === cat.slug ? { category: null } : { category: cat.slug })}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-all",
              isActive("category", cat.slug)
                ? "bg-primary/10 font-medium text-primary"
                : "text-white/50 hover:bg-white/5 hover:text-white/80",
            )}
          >
            <span>{cat.name}</span>
          </Link>
        ))}
      </FilterGroup>

      {/* Level */}
      <FilterGroup title="Level">
        {levels.map((level) => {
          const val = level.toLowerCase();
          return (
            <Link
              key={val}
              href={buildUrl(isActive("level", val) ? { level: null } : { level: val })}
              className={cn(
                "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-all",
                isActive("level", val)
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-white/50 hover:bg-white/5 hover:text-white/80",
              )}
            >
              <span>{level}</span>
            </Link>
          );
        })}
      </FilterGroup>

      {/* Price */}
      <FilterGroup title="Price">
        {priceOptions.map((opt) => (
          <Link
            key={opt.value}
            href={buildUrl(isActive("price", opt.value) ? { price: null } : { price: opt.value })}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-all",
              isActive("price", opt.value)
                ? "bg-primary/10 font-medium text-primary"
                : "text-white/50 hover:bg-white/5 hover:text-white/80",
            )}
          >
            <span>{opt.label}</span>
          </Link>
        ))}
      </FilterGroup>

      {/* Rating */}
      <FilterGroup title="Rating" defaultOpen={false}>
        {ratingOptions.map((r) => {
          const val = String(r);
          const stars = Array.from({ length: 5 }, (_, i) => i < r);
          return (
            <Link
              key={val}
              href={buildUrl(isActive("rating", val) ? { rating: null } : { rating: val })}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition-all",
                isActive("rating", val)
                  ? "bg-primary/10 font-medium text-primary"
                  : "text-white/50 hover:bg-white/5 hover:text-white/80",
              )}
            >
              <div className="flex gap-0.5">
                {stars.map((filled, i) => (
                  <StarIcon key={i} filled={filled} />
                ))}
              </div>
              <span>& up</span>
            </Link>
          );
        })}
      </FilterGroup>

      {/* Sort */}
      <FilterGroup title="Sort By">
        {sortOptions.map((opt) => (
          <Link
            key={opt.value}
            href={buildUrl(isActive("sort", opt.value) ? { sort: null } : { sort: opt.value })}
            className={cn(
              "flex items-center justify-between rounded-xl px-3 py-2 text-sm transition-all",
              isActive("sort", opt.value) || (opt.value === "newest" && !searchParams.get("sort"))
                ? "bg-primary/10 font-medium text-primary"
                : "text-white/50 hover:bg-white/5 hover:text-white/80",
            )}
          >
            <span>{opt.label}</span>
          </Link>
        ))}
      </FilterGroup>

      {/* Clear all */}
      {hasAnyFilter && (
        <Link
          href={pathname}
          className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-sm font-medium text-white/60 transition hover:border-white/20 hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
          Clear all filters
        </Link>
      )}
    </div>
  );
}

function StarIcon({ filled }: { filled: boolean }) {
  return (
    <svg className={cn("h-4 w-4", filled ? "text-amber-400" : "text-white/20")} fill="currentColor" viewBox="0 0 20 20">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}
