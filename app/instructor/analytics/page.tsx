import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { BarChart3, BookOpen, Users, Star, DollarSign, TrendingUp } from "lucide-react";

export default async function InstructorAnalyticsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;
  const userRole = session.user.role;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const courses = await db.course.findMany({
    where: { instructorId: userId },
    include: {
      _count: { select: { enrollments: true, reviews: true } },
      reviews: { select: { rating: true } },
      category: { select: { name: true } },
    },
  });

  const totalStudents = courses.reduce((s, c) => s + c._count.enrollments, 0);
  const totalReviews = courses.reduce((s, c) => s + c._count.reviews, 0);
  const avgRating = totalReviews > 0
    ? courses.reduce((s, c) => s + c.reviews.reduce((r, v) => r + v.rating, 0), 0) / totalReviews
    : 0;
  const totalRevenue = courses.reduce((s, c) => s + c.price * c._count.enrollments, 0);
  const publishedCount = courses.filter((c) => c.status === "PUBLISHED").length;
  const draftCount = courses.filter((c) => c.status === "DRAFT").length;

  const categoryData = Object.entries(
    courses.reduce((acc: Record<string, number>, c) => {
      const name = c.category.name;
      acc[name] = (acc[name] || 0) + c._count.enrollments;
      return acc;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const maxCat = categoryData.length > 0 ? Math.max(...categoryData.map(([, v]) => v)) : 1;

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Analytics</h1>
              <p className="mt-1 text-muted-foreground">
                Track your course performance and student engagement
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{courses.length}</p>
                <p className="text-sm text-muted-foreground">Total Courses</p>
              </div>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              {publishedCount} published / {draftCount} draft
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalStudents}</p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-100 p-2 dark:bg-yellow-900/30">
                <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">
                  {avgRating > 0 ? avgRating.toFixed(1) : "N/A"}
                </p>
                <p className="text-sm text-muted-foreground">Avg Rating ({totalReviews})</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
                <p className="text-sm text-muted-foreground">Est. Revenue</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 text-xl font-bold">Course Performance</h2>
            <div className="rounded-xl border bg-card">
              {courses.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">No courses yet</div>
              ) : (
                <div className="divide-y">
                  {courses.map((course) => {
                    const courseAvg = course.reviews.length > 0
                      ? course.reviews.reduce((s, r) => s + r.rating, 0) / course.reviews.length
                      : 0;
                    return (
                      <div key={course.id} className="flex items-center justify-between p-4">
                        <div>
                          <p className="font-medium">{course.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {course._count.enrollments} students &middot; {courseAvg.toFixed(1)} rating
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatPrice(course.price * course._count.enrollments)}</p>
                          <p className="text-xs text-muted-foreground">{course.status}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">Students by Category</h2>
            <div className="rounded-xl border bg-card p-6">
              {categoryData.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data yet</p>
              ) : (
                <div className="space-y-4">
                  {categoryData.map(([name, count]) => (
                    <div key={name}>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>{name}</span>
                        <span className="text-muted-foreground">{count} students</span>
                      </div>
                      <div className="h-2 rounded-full bg-muted">
                        <div
                          className="h-2 rounded-full bg-primary transition-all"
                          style={{ width: `${(count / maxCat) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <section>
          <h2 className="mb-4 text-xl font-bold">Revenue Overview</h2>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-4">
              <div className="rounded-lg bg-purple-100 p-3 dark:bg-purple-900/30">
                <TrendingUp className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-3xl font-bold">{formatPrice(totalRevenue)}</p>
                <p className="text-sm text-muted-foreground">
                  Estimated lifetime revenue from {totalStudents} enrollments across {courses.length} courses
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
