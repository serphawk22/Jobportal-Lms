import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  Star,
  Award,
  BarChart3,
} from "lucide-react";

async function getAnalytics() {
  const [
    totalUsers,
    totalInstructors,
    totalStudents,
    totalCourses,
    publishedCourses,
    totalEnrollments,
    totalRevenue,
    totalReviews,
    averageRating,
    totalCertificates,
    coursesByCategory,
    recentOrders,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "INSTRUCTOR" } }),
    db.user.count({ where: { role: "STUDENT" } }),
    db.course.count(),
    db.course.count({ where: { status: "PUBLISHED" } }),
    db.enrollment.count(),
    db.order.aggregate({ _sum: { totalAmount: true }, where: { status: "COMPLETED" } }),
    db.review.count(),
    db.review.aggregate({ _avg: { rating: true } }),
    db.certificate.count(),
    db.course.groupBy({
      by: ["categoryId"],
      _count: { id: true },
    }),
    db.order.findMany({
      where: { status: "COMPLETED" },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true, email: true } },
        items: { include: { course: { select: { title: true } } } },
      },
    }),
  ]);

  const categoryNames = await db.category.findMany({
    where: { id: { in: coursesByCategory.map((c) => c.categoryId) } },
    select: { id: true, name: true },
  });
  const categoryMap = Object.fromEntries(categoryNames.map((c) => [c.id, c.name]));

  return {
    totalUsers,
    totalInstructors,
    totalStudents,
    totalCourses,
    publishedCourses,
    totalEnrollments,
    totalRevenue: totalRevenue._sum.totalAmount || 0,
    totalReviews,
    averageRating: averageRating._avg.rating || 0,
    totalCertificates,
    coursesByCategory: coursesByCategory.map((c) => ({
      name: categoryMap[c.categoryId] || "Unknown",
      count: c._count.id,
    })),
    recentOrders,
  };
}

export default async function AdminAnalyticsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/login");

  const data = await getAnalytics();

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
                Platform-wide statistics and insights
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
                <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{data.totalUsers}</p>
                <p className="text-sm text-muted-foreground">Total Users</p>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              {data.totalStudents} students &middot; {data.totalInstructors} instructors
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                <BookOpen className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{data.totalCourses}</p>
                <p className="text-sm text-muted-foreground">Total Courses</p>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              {data.publishedCourses} published
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-yellow-100 p-2 dark:bg-yellow-900/30">
                <TrendingUp className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{data.totalEnrollments}</p>
                <p className="text-sm text-muted-foreground">Enrollments</p>
              </div>
            </div>
            <div className="mt-3 text-xs text-muted-foreground">
              {data.totalCertificates} certificates issued
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatPrice(data.totalRevenue)}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 text-xl font-bold">Reviews</h2>
            <div className="rounded-xl border bg-card p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-900/30">
                  <Star className="h-8 w-8 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{data.averageRating.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">
                    Average rating ({data.totalReviews} reviews)
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">Certificates</h2>
            <div className="rounded-xl border bg-card p-6">
              <div className="flex items-center gap-4">
                <div className="rounded-lg bg-indigo-100 p-3 dark:bg-indigo-900/30">
                  <Award className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-3xl font-bold">{data.totalCertificates}</p>
                  <p className="text-sm text-muted-foreground">
                    Certificates issued
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 text-xl font-bold">Courses by Category</h2>
            <div className="rounded-xl border bg-card p-6">
              {data.coursesByCategory.length > 0 ? (
                <div className="space-y-4">
                  {data.coursesByCategory.map((cat) => {
                    const max = Math.max(...data.coursesByCategory.map((c) => c.count));
                    const pct = (cat.count / max) * 100;
                    return (
                      <div key={cat.name}>
                        <div className="mb-1 flex justify-between text-sm">
                          <span>{cat.name}</span>
                          <span className="text-muted-foreground">{cat.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-muted">
                          <div
                            className="h-2 rounded-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No categories yet</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">Recent Orders</h2>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">User</th>
                    <th className="px-4 py-3 text-left font-medium">Course</th>
                    <th className="px-4 py-3 text-left font-medium">Amount</th>
                    <th className="px-4 py-3 text-left font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">
                        {order.user.name || order.user.email}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {order.items.map((i) => i.course.title).join(", ")}
                      </td>
                      <td className="px-4 py-3">{formatPrice(order.totalAmount)}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {order.createdAt.toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                  {data.recentOrders.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                        No orders yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </>
  );

  return <DashboardLayout role="ADMIN">{content}</DashboardLayout>;
}
