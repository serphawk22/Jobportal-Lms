"use client";

import { useAuthStore } from "@/store/authStore";
import { useEnrollments, useProgress } from "@/hooks/useAuth";
import Link from "next/link";
import { BookOpen, PlayCircle, CheckCircle, Clock, TrendingUp, BarChart3 } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { user, isLoading: authLoading } = useAuthStore();
  const { data: enrollments } = useEnrollments();

  if (authLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Please sign in to view your dashboard</h1>
        <Link href="/auth/login" className="mt-4 inline-block text-primary hover:underline">Sign In</Link>
      </div>
    );
  }

  const enrolledCourses = enrollments || [];
  const completedCourses = enrolledCourses.filter((e: any) => e.completed);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">My Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {user.name}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <BookOpen className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{enrolledCourses.length}</p>
              <p className="text-sm text-muted-foreground">Enrolled Courses</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <CheckCircle className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{completedCourses.length}</p>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
              <TrendingUp className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {enrolledCourses.length > 0
                  ? Math.round((completedCourses.length / enrolledCourses.length) * 100)
                  : 0}%
              </p>
              <p className="text-sm text-muted-foreground">Completion Rate</p>
            </div>
          </div>
        </div>
      </div>

      {/* My Courses */}
      <h2 className="mt-12 text-xl font-bold">My Courses</h2>
      {enrolledCourses.length === 0 ? (
        <div className="mt-4 rounded-xl border p-8 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <p className="mt-4 text-muted-foreground">You haven't enrolled in any courses yet.</p>
          <Link href="/courses" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            Browse Courses
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-4">
          {enrolledCourses.map((enrollment: any) => {
            const course = enrollment.course;
            return (
              <div key={enrollment.id} className="flex items-center gap-4 rounded-xl border p-4 hover:shadow-sm transition">
                {course.thumbnail ? (
                  <img src={course.thumbnail} alt={course.title} className="h-20 w-32 rounded-lg object-cover" />
                ) : (
                  <div className="flex h-20 w-32 items-center justify-center rounded-lg bg-muted text-muted-foreground/30">
                    <BookOpen className="h-8 w-8" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <Link href={`/courses/${course.slug}`} className="font-semibold hover:text-primary transition line-clamp-1">
                    {course.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Enrolled {new Date(enrollment.createdAt).toLocaleDateString()}
                  </p>
                  <div className="mt-2">
                    <div className="h-1.5 w-full rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${enrollment.progress || 0}%` }}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{enrollment.progress || 0}% complete</p>
                  </div>
                </div>
                <Link
                  href={`/learn/${course.id}/${course.sections?.[0]?.lessons?.[0]?.id || ""}`}
                  className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <PlayCircle className="h-4 w-4" /> Continue
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
