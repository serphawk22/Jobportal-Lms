"use client";

import { useState } from "react";
import { useCourses, useCategories } from "@/hooks/useAuth";
import { CourseCard } from "@/components/course/CourseCard";
import { Search, SlidersHorizontal, X } from "lucide-react";

export default function CoursesPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  const { data: categoriesData } = useCategories();
  const { data: coursesData, isLoading } = useCourses({ search, category: category || undefined, sort, page, limit: 12 });
  const courses = coursesData?.data || [];
  const totalPages = coursesData?.totalPages || 1;
  const total = coursesData?.total || 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold">All Courses</h1>
          <p className="text-muted-foreground">{total} courses available</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search courses..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full rounded-lg border bg-background pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className="rounded-lg border p-2 hover:bg-accent">
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mt-4 flex flex-wrap gap-4 rounded-xl border p-4">
          <div>
            <label className="text-sm font-medium">Category</label>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="mt-1 rounded-lg border bg-background px-3 py-1.5 text-sm"
            >
              <option value="">All Categories</option>
              {(categoriesData || []).map((cat: any) => (
                <option key={cat.id} value={cat.slug}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Sort By</label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="mt-1 rounded-lg border bg-background px-3 py-1.5 text-sm"
            >
              <option value="newest">Newest</option>
              <option value="popular">Most Popular</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
          <button onClick={() => { setCategory(""); setSearch(""); setSort("newest"); setPage(1); }} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
            <X className="h-3 w-3" /> Clear Filters
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-video animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="mt-16 text-center">
          <p className="text-lg text-muted-foreground">No courses found.</p>
          <button onClick={() => { setCategory(""); setSearch(""); }} className="mt-2 text-sm text-primary hover:underline">Clear filters</button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course: any) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-accent disabled:opacity-50"
              >
                Previous
              </button>
              <span className="text-sm text-muted-foreground">Page {page} of {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="rounded-lg border px-4 py-2 text-sm hover:bg-accent disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
