"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatPrice } from "@/lib/utils";
import {
  Search,
  BookOpen,
  CalendarDays,
  CheckCircle,
  XCircle,
  Trash2,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";

interface Course {
  id: string;
  title: string;
  slug: string;
  price: number;
  status: string;
  createdAt: Date;
  instructor: { name: string | null; email: string | null };
  category: { name: string };
  _count: { enrollments: number; sections: number };
}

interface CoursesData {
  courses: Course[];
  total: number;
  page: number;
  totalPages: number;
}

const statusVariant: Record<string, "default" | "warning" | "success" | "danger"> = {
  DRAFT: "warning",
  PUBLISHED: "success",
  ARCHIVED: "danger",
};

export function CoursesManager() {
  const router = useRouter();
  const [data, setData] = useState<CoursesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [updating, setUpdating] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set("status", statusFilter);
      params.set("page", String(page));
      const res = await fetch(`/api/admin/courses?${params}`);
      if (!res.ok) throw new Error("Failed to fetch courses");
      const json = await res.json();
      setData(json);
    } catch {
      setError("Failed to load courses");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const handleStatusChange = async (courseId: string, newStatus: string) => {
    setUpdating(courseId);
    try {
      const res = await fetch(`/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchCourses();
        router.refresh();
      }
    } catch {
      console.error("Failed to update course status");
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setUpdating(deleteTarget.id);
    try {
      const res = await fetch(`/api/courses/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteTarget(null);
        fetchCourses();
        router.refresh();
      }
    } catch {
      console.error("Failed to delete course");
    } finally {
      setUpdating(null);
    }
  };

  const totalEnrollments = data?.courses.reduce((sum, c) => sum + c._count.enrollments, 0) || 0;
  const totalRevenue = data?.courses.reduce((sum, c) => sum + c.price * c._count.enrollments, 0) || 0;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
              <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{data?.total ?? 0}</p>
              <p className="text-sm text-muted-foreground">Total Courses</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
              <BookOpen className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalEnrollments}</p>
              <p className="text-sm text-muted-foreground">Total Enrollments</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
              <BookOpen className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
              <p className="text-sm text-muted-foreground">Est. Revenue</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="rounded-lg border border-input bg-background px-3 py-2 text-sm"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        {data && (
          <p className="text-sm text-muted-foreground">{data.total} course{data.total !== 1 ? "s" : ""}</p>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-destructive" />
          <p className="mt-2 text-sm text-destructive">{error}</p>
          <button onClick={fetchCourses} className="mt-3 text-sm font-medium text-primary hover:underline">
            Try again
          </button>
        </div>
      ) : !data || data.courses.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-lg font-medium">No courses found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {statusFilter ? "No courses match the selected status." : "No courses have been created yet."}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Course</th>
                  <th className="px-4 py-3 text-left font-medium">Instructor</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Price</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Enrollments</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.courses.map((course) => (
                  <tr key={course.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <Link
                        href={`/courses/${course.slug}`}
                        className="font-medium hover:text-primary"
                      >
                        {course.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {course.instructor.name || course.instructor.email}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="default">{course.category.name}</Badge>
                    </td>
                    <td className="px-4 py-3">{formatPrice(course.price)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant[course.status] || "default"}>
                        {course.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {course._count.enrollments}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {course.status === "DRAFT" && (
                          <button
                            onClick={() => handleStatusChange(course.id, "PUBLISHED")}
                            disabled={updating === course.id}
                            className="rounded-lg bg-green-100 p-1.5 text-green-700 transition hover:bg-green-200 disabled:opacity-50 dark:bg-green-900/30 dark:text-green-400"
                            title="Approve & Publish"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        {course.status === "PUBLISHED" && (
                          <button
                            onClick={() => handleStatusChange(course.id, "ARCHIVED")}
                            disabled={updating === course.id}
                            className="rounded-lg bg-red-100 p-1.5 text-red-700 transition hover:bg-red-200 disabled:opacity-50 dark:bg-red-900/30 dark:text-red-400"
                            title="Archive"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        )}
                        {course.status === "ARCHIVED" && (
                          <button
                            onClick={() => handleStatusChange(course.id, "PUBLISHED")}
                            disabled={updating === course.id}
                            className="rounded-lg bg-green-100 p-1.5 text-green-700 transition hover:bg-green-200 disabled:opacity-50 dark:bg-green-900/30 dark:text-green-400"
                            title="Restore"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => setDeleteTarget(course)}
                          disabled={updating === course.id}
                          className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-red-100 hover:text-red-600 disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {(data.page - 1) * 10 + 1}-{Math.min(data.page * 10, data.total)} of {data.total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="rounded-lg border p-2 transition hover:bg-accent disabled:opacity-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm text-muted-foreground">
                  Page {data.page} of {data.totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                  className="rounded-lg border p-2 transition hover:bg-accent disabled:opacity-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Course">
        <p className="text-sm text-muted-foreground">
          Are you sure you want to delete <strong>{deleteTarget?.title}</strong>?
          This action cannot be undone. All associated content (sections, lessons, enrollments) will also be removed.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => setDeleteTarget(null)}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-accent"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={updating === deleteTarget?.id}
            className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition hover:bg-destructive/90 disabled:opacity-50"
          >
            {updating === deleteTarget?.id ? "Deleting..." : "Delete"}
          </button>
        </div>
      </Modal>
    </div>
  );
}
