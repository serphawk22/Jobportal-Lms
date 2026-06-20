"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, X, LayoutGrid, List, ArrowUpDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { CourseCard } from "./CourseCard";
import { CourseFilter } from "./CourseFilter";
import { Pagination } from "./Pagination";
import type { CourseCardData, CategoryData } from "@/lib/course-queries";

interface CoursesClientProps {
  courses: CourseCardData[];
  categories: CategoryData[];
  total: number;
  totalPages: number;
  currentPage: number;
  popularCourses: CourseCardData[];
}

export function CoursesClient({
  courses,
  categories,
  total,
  totalPages,
  currentPage,
  popularCourses,
}: CoursesClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialQ = searchParams.get("q") ?? "";
  const [searchValue, setSearchValue] = useState(initialQ);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchFocused, setSearchFocused] = useState(false);
  const isFirstRender = useRef(true);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      const sp = new URLSearchParams(searchParams.toString());
      if (searchValue) sp.set("q", searchValue);
      else sp.delete("q");
      sp.delete("page");
      router.push(`${pathname}?${sp.toString()}`);
    }, 400);
    return () => { if (debounceTimer.current) clearTimeout(debounceTimer.current); };
  }, [searchValue]);

  useEffect(() => {
    const urlQ = searchParams.get("q") ?? "";
    if (searchValue !== urlQ) setSearchValue(urlQ);
  }, [searchParams]);

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      const sp = new URLSearchParams(searchParams.toString());
      if (value === "newest") sp.delete("sort");
      else sp.set("sort", value);
      sp.delete("page");
      router.push(`${pathname}?${sp.toString()}`);
    },
    [pathname, searchParams, router],
  );

  const currentSort = searchParams.get("sort") ?? "newest";
  const hasFilters = Array.from(searchParams.keys()).some((k) => k !== "sort");

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <section className="bg-[#020617]">
      <div className="px-4 pb-8 sm:px-6 lg:px-8">
        {/* Compact Header */}
        <div className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between sm:py-6">
          <div className="shrink-0">
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">Courses</h1>
            <p className="mt-0.5 text-sm text-white/40">Discover expert-led courses</p>
          </div>

          <div className="flex flex-1 items-center gap-2 sm:max-w-xl sm:justify-end">
            {/* Search */}
            <div className="relative flex-1">
              <div
                className={cn(
                  "group relative overflow-hidden rounded-xl border transition-all duration-200",
                  searchFocused
                    ? "border-primary/40 shadow-sm shadow-primary/10"
                    : "border-white/10 hover:border-white/20",
                )}
              >
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30 transition group-focus-within:text-primary" />
                <input
                  ref={searchRef}
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setSearchFocused(false)}
                  placeholder="Search courses..."
                  className="w-full bg-[#0F172A] py-2.5 pl-10 pr-9 text-sm text-white placeholder-white/30 outline-none"
                />
                <kbd className="absolute right-2.5 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 rounded-md border border-white/5 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-white/30 sm:flex">
                  ⌘K
                </kbd>
              </div>
            </div>

            {/* Sort */}
            <div className="relative">
              <select
                className="appearance-none rounded-xl border border-white/10 bg-[#0F172A] py-2.5 pl-3 pr-8 text-xs text-white/70 outline-none transition hover:border-white/20 focus:border-primary/30"
                onChange={handleSortChange}
                value={currentSort}
              >
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low</option>
                <option value="price-desc">Price: High</option>
                <option value="rating">Highest Rated</option>
              </select>
              <ArrowUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/30" />
            </div>

            {/* View toggle */}
            <div className="hidden rounded-xl border border-white/10 bg-[#0F172A] p-0.5 sm:flex">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-xs font-medium transition",
                  viewMode === "grid" ? "bg-primary/10 text-primary" : "text-white/40 hover:text-white/70",
                )}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "rounded-lg px-2.5 py-2 text-xs font-medium transition",
                  viewMode === "list" ? "bg-primary/10 text-primary" : "text-white/40 hover:text-white/70",
                )}
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            {/* Mobile filter */}
            <button
              onClick={() => setShowMobileFilters(true)}
              className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0F172A] px-3 py-2.5 text-xs font-medium text-white/70 transition hover:border-white/20 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
              {hasFilters && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white">
                  {Array.from(searchParams.keys()).filter((k) => k !== "sort").length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Results count */}
        {total > 0 && (
          <p className="mb-3 text-xs text-white/40">
            Showing <span className="text-white/70">{total}</span>{" "}
            {total === 1 ? "course" : "courses"}
            {searchParams.get("q") && (
              <span>
                {" "}for &ldquo;<span className="text-white/70">{searchParams.get("q")}</span>&rdquo;
              </span>
            )}
          </p>
        )}

        {/* Layout */}
        <div className="flex gap-6 lg:gap-8">
          {/* Desktop Filter Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden w-60 shrink-0 lg:block"
          >
            <div className="sticky top-20 rounded-xl border border-white/5 bg-[#0F172A]/80 p-4 backdrop-blur-xl">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-semibold text-white">Filters</h3>
                {hasFilters && (
                  <Link href={pathname} className="text-[11px] text-primary transition hover:text-primary/80">
                    Clear all
                  </Link>
                )}
              </div>
              <CourseFilter categories={categories} searchParams={searchParams} />
            </div>
          </motion.aside>

          {/* Main Content */}
          <main className="min-w-0 flex-1">
            {courses.length > 0 ? (
              <>
                <AnimatePresence mode="wait">
                  {viewMode === "grid" ? (
                    <motion.div
                      key="grid"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-3"
                    >
                      {courses.map((course, i) => (
                        <CourseCard key={course.id} course={course} index={i} />
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="list"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-2"
                    >
                      {courses.map((course, i) => (
                        <CourseCard key={course.id} course={course} index={i} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                {totalPages > 1 && (
                  <div className="mt-6">
                    <Pagination
                      currentPage={currentPage}
                      totalPages={totalPages}
                      basePath={pathname}
                      searchParams={searchParams}
                    />
                  </div>
                )}

                {/* Popular Courses */}
                {popularCourses.length > 0 && (
                  <section className="mt-8 border-t border-white/5 pt-8">
                    <div className="mb-4 flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-amber-400" />
                      <h2 className="text-base font-semibold text-white">Popular Courses</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                      {popularCourses.map((course, i) => (
                        <CourseCard key={course.id} course={course} index={i} />
                      ))}
                    </div>
                  </section>
                )}
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center rounded-xl border border-white/5 bg-[#0F172A] py-16"
              >
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-primary/5">
                  <Search className="h-6 w-6 text-primary/40" />
                </div>
                <h3 className="text-lg font-semibold text-white">No courses found</h3>
                <p className="mt-1 max-w-md text-center text-sm text-white/40">
                  We couldn&apos;t find any courses matching your search. Try different keywords or adjust your filters.
                </p>
                {hasFilters && (
                  <Link
                    href={pathname}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm font-medium text-white/70 transition hover:border-white/20 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                    Clear all filters
                  </Link>
                )}
              </motion.div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      <AnimatePresence>
        {showMobileFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowMobileFilters(false)}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 z-50 w-80 overflow-y-auto border-l border-white/5 bg-[#020617] p-5"
            >
              <div className="mb-5 flex items-center justify-between">
                <h3 className="text-base font-semibold text-white">Filters</h3>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <CourseFilter categories={categories} searchParams={searchParams} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
