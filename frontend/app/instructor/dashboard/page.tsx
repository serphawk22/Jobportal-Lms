"use client";

import { useAuthStore } from "@/store/authStore";
import { useInstructorCourses } from "@/hooks/useAuth";
import Link from "next/link";
import { BookOpen, Plus, DollarSign, Users, Eye } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function InstructorDashboardPage() {
  const { user } = useAuthStore();
  const { data: coursesData, isLoading } = useInstructorCourses();
  const courses = coursesData?.data || [];

  if (isLoading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const totalStudents = courses.reduce((a: number, c: any) => a + (c._count?.enrollments || 0), 0);
  const totalRevenue = courses.reduce((a: number, c: any) => a + (c._count?.enrollments || 0) * (c.price || 0), 0);
  const publishedCourses = courses.filter((c: any) => c.status === "PUBLISHED").length;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Instructor Dashboard</h1>
          <p className="text-muted-foreground">Manage your courses and students</p>
        </div>
        <Link
          href="/instructor/courses/new"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" /> New Course
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border p-6">
          <p className="text-3xl font-bold">{courses.length}</p>
          <p className="text-sm text-muted-foreground">Total Courses</p>
        </div>
        <div className="rounded-xl border p-6">
          <p className="text-3xl font-bold">{publishedCourses}</p>
          <p className="text-sm text-muted-foreground">Published</p>
        </div>
        <div className="rounded-xl border p-6">
          <p className="text-3xl font-bold">{totalStudents}</p>
          <p className="text-sm text-muted-foreground">Total Students</p>
        </div>
        <div className="rounded-xl border p-6">
          <p className="text-3xl font-bold">{formatPrice(totalRevenue)}</p>
          <p className="text-sm text-muted-foreground">Estimated Revenue</p>
        </div>
      </div>

      <h2 className="mt-12 text-xl font-bold">My Courses</h2>
      <div className="mt-4 grid gap-4">
        {courses.map((course: any) => (
          <div key={course.id} className="flex items-center gap-4 rounded-xl border p-4">
            {course.thumbnail ? (
              <img src={course.thumbnail} alt={course.title} className="h-16 w-28 rounded-lg object-cover" />
            ) : (
              <div className="flex h-16 w-28 items-center justify-center rounded-lg bg-muted"><BookOpen className="h-6 w-6 text-muted-foreground/30" /></div>
            )}
            <div className="flex-1 min-w-0">
              <Link href={`/instructor/courses/${course.id}/edit`} className="font-semibold hover:text-primary line-clamp-1">{course.title}</Link>
              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                <span className={`rounded-full px-2 py-0.5 ${
                  course.status === "PUBLISHED" ? "bg-green-100 text-green-700" :
                  course.status === "DRAFT" ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-700"
                }`}>{course.status}</span>
                <span className="flex items-center gap-1"><Users className="h-3 w-3" /> {course._count?.enrollments || 0}</span>
                {course.price > 0 && <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> {formatPrice(course.price)}</span>}
              </div>
            </div>
            <Link href={`/instructor/courses/${course.id}/edit`} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent">Edit</Link>
            <Link href={`/courses/${course.slug}`} className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent"><Eye className="h-4 w-4" /></Link>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="rounded-xl border p-8 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
            <p className="mt-4 text-muted-foreground">You haven't created any courses yet.</p>
            <Link href="/instructor/courses/new" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4" /> Create Your First Course
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
