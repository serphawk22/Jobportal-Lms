import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { Plus, DollarSign, Users, Star, Eye, BookOpen, UserCheck } from "lucide-react";

async function getInstructorData(userId: string) {
  const courses = await db.course.findMany({
    where: { instructorId: userId },
    include: {
      _count: { select: { enrollments: true, reviews: true } },
      category: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const [ratingAgg, overallRating] = await Promise.all([
    db.review.groupBy({
      by: ["courseId"],
      where: { course: { instructorId: userId } },
      _avg: { rating: true },
    }),
    db.review.aggregate({
      where: { course: { instructorId: userId } },
      _avg: { rating: true },
      _count: true,
    }),
  ]);

  const ratingMap = new Map(ratingAgg.map((r) => [r.courseId, r._avg.rating ?? 0]));

  const totalStudents = courses.reduce(
    (acc, c) => acc + c._count.enrollments,
    0
  );
  const totalRevenue = courses.reduce((acc, c) => {
    const enrollCount = c._count.enrollments;
    return acc + c.price * enrollCount;
  }, 0);
  const publishedCount = courses.filter((c) => c.status === "PUBLISHED").length;
  const draftCount = courses.filter((c) => c.status === "DRAFT").length;

  return {
    courses: courses.map((c) => ({
      ...c,
      avgRating: ratingMap.get(c.id) ?? 0,
    })),
    totalStudents,
    totalReviews: overallRating._count,
    avgRating: overallRating._avg.rating ?? 0,
    totalRevenue,
    publishedCount,
    draftCount,
  };
}

export default async function InstructorDashboardPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const userId = session.user.id!;
  const userRole = session.user.role!;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const data = await getInstructorData(userId);

  const content = (
    <>
      <div className="relative overflow-hidden border-b border-white/10 bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-purple-50/50 dark:from-slate-900/50 dark:via-blue-900/20 dark:to-purple-900/20 backdrop-blur-sm">
        {/* Decorative elements */}
        <div className="absolute -top-20 -right-20 h-40 w-40 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 dark:from-blue-900/20 dark:to-purple-900/20 blur-3xl opacity-30" />
        <div className="absolute -bottom-10 -left-20 h-32 w-32 rounded-full bg-gradient-to-tr from-purple-200 to-pink-200 dark:from-purple-900/20 dark:to-pink-900/20 blur-3xl opacity-20" />
        
        <div className="relative container mx-auto px-4 py-6">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="h-1 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500" />
                <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                  Instructor Dashboard
                </h1>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Track your courses, earnings, and student engagement
              </p>
            </div>
            <Link
              href="/instructor/courses/new"
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:shadow-xl hover:shadow-blue-500/40 hover:from-blue-600 hover:to-purple-600 active:scale-95"
            >
              <Plus className="h-5 w-5" />
              New Course
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto space-y-8 px-4 py-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="group rounded-2xl border border-transparent bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-6 transition hover:border-blue-200 hover:shadow-lg dark:hover:border-blue-800">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <p className="mt-2 text-3xl font-bold tracking-tight">{formatPrice(data.totalRevenue)}</p>
              </div>
              <div className="rounded-xl bg-blue-100 p-3 transition group-hover:scale-110 group-hover:bg-blue-200 dark:bg-blue-900/40 dark:group-hover:bg-blue-900/60">
                <DollarSign className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="group rounded-2xl border border-transparent bg-gradient-to-br from-green-500/10 to-green-600/5 p-6 transition hover:border-green-200 hover:shadow-lg dark:hover:border-green-800">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                <p className="mt-2 text-3xl font-bold tracking-tight">{data.totalStudents}</p>
              </div>
              <div className="rounded-xl bg-green-100 p-3 transition group-hover:scale-110 group-hover:bg-green-200 dark:bg-green-900/40 dark:group-hover:bg-green-900/60">
                <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="group rounded-2xl border border-transparent bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 p-6 transition hover:border-yellow-200 hover:shadow-lg dark:hover:border-yellow-800">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Rating</p>
                <p className="mt-2 text-3xl font-bold tracking-tight">
                  {data.avgRating > 0 ? data.avgRating.toFixed(1) : "N/A"}
                </p>
              </div>
              <div className="rounded-xl bg-yellow-100 p-3 transition group-hover:scale-110 group-hover:bg-yellow-200 dark:bg-yellow-900/40 dark:group-hover:bg-yellow-900/60">
                <Star className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="group rounded-2xl border border-transparent bg-gradient-to-br from-purple-500/10 to-purple-600/5 p-6 transition hover:border-purple-200 hover:shadow-lg dark:hover:border-purple-800">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Courses</p>
                <p className="mt-2 text-3xl font-bold tracking-tight">{data.courses.length}</p>
                <p className="mt-1 text-xs text-muted-foreground">{data.publishedCount} published • {data.draftCount} draft</p>
              </div>
              <div className="rounded-xl bg-purple-100 p-3 transition group-hover:scale-110 group-hover:bg-purple-200 dark:bg-purple-900/40 dark:group-hover:bg-purple-900/60">
                <BookOpen className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
            </div>
          </div>
        </div>

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight">Your Courses</h2>
            <span className="text-sm text-muted-foreground">{data.courses.length} total courses</span>
          </div>
          {data.courses.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border shadow-sm">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 backdrop-blur-sm">
                  <tr className="border-b">
                    <th className="px-6 py-4 text-left font-semibold">Course</th>
                    <th className="px-6 py-4 text-left font-semibold">Category</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-center font-semibold">Students</th>
                    <th className="px-6 py-4 text-center font-semibold">Rating</th>
                    <th className="px-6 py-4 text-right font-semibold">Price</th>
                    <th className="px-6 py-4 text-center font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.courses.map((course) => {
                    return (
                      <tr key={course.id} className="transition hover:bg-muted/50">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-foreground">{course.title}</div>
                        </td>
                        <td className="px-6 py-4 text-muted-foreground">{course.category.name}</td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={
                              course.status === "PUBLISHED"
                                ? "success"
                                : course.status === "DRAFT"
                                ? "warning"
                                : "default"
                            }
                          >
                            {course.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Link
                            href={`/instructor/courses/${course.id}/students`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-primary transition hover:bg-primary/10"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            {course._count.enrollments}
                          </Link>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">
                              {course.avgRating > 0 ? course.avgRating.toFixed(1) : "-"}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right font-semibold">
                          {course.price === 0 ? (
                            <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
                              Free
                            </span>
                          ) : (
                            formatPrice(course.price)
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Link
                            href={`/instructor/courses/${course.id}/edit`}
                            className="inline-flex items-center gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary transition hover:bg-primary/20"
                          >
                            Edit
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed py-12 text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold">No courses yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">Get started by creating your first course</p>
              <Link
                href="/instructor/courses/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="h-4 w-4" />
                Create Course
              </Link>
            </div>
          )}
        </section>
      </div>
    </>
  );

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
