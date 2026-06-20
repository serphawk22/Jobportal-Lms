import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { BookOpen, ArrowRight, PlayCircle } from "lucide-react";

export default async function MyCoursesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String(session.user.role || "").toUpperCase();
  if (role !== "STUDENT" && role !== "ADMIN") redirect("/login");

  const userId = session.user.id;

  const enrollments = await db.enrollment.findMany({
    where: { userId },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          thumbnail: true,
          level: true,
          instructor: { select: { name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/40 dark:via-indigo-950/40 dark:to-purple-950/40">
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
          <div className="space-y-2">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">
              My Courses
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Track your enrolled courses and continue learning
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        {enrollments.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-12 sm:p-16 text-center">
            <BookOpen className="h-14 w-14 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-2xl sm:text-3xl font-bold mb-2">No courses enrolled yet</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
              Browse our course catalog and enroll in a course to get started.
            </p>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition"
            >
              Browse Courses
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {enrollments.map((enrollment) => (
              <Link
                key={enrollment.id}
                href={`/courses/${enrollment.course.slug}`}
                className="group rounded-xl border bg-card overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="relative aspect-video bg-muted">
                  {enrollment.course.thumbnail ? (
                    <Image src={enrollment.course.thumbnail} alt={enrollment.course.title} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <PlayCircle className="h-12 w-12 text-muted-foreground/40" />
                    </div>
                  )}
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-semibold line-clamp-1 group-hover:text-primary transition-colors">
                    {enrollment.course.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {enrollment.course.instructor.name}
                  </p>
                  <p className="text-xs text-muted-foreground capitalize">
                    {enrollment.course.level.toLowerCase()}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );

  return <DashboardLayout role="STUDENT">{content}</DashboardLayout>;
}
