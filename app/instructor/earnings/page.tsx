import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { DollarSign, BookOpen, Users, TrendingUp, CalendarDays } from "lucide-react";

export default async function InstructorEarningsPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;
  const userRole = session.user.role;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const courses = await db.course.findMany({
    where: { instructorId: userId },
    include: {
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalEnrollments = courses.reduce((s, c) => s + c._count.enrollments, 0);
  const totalRevenue = courses.reduce((s, c) => s + c.price * c._count.enrollments, 0);
  const publishedCount = courses.filter((c) => c.status === "PUBLISHED").length;

  const orders = await db.order.findMany({
    where: {
      status: "COMPLETED",
      items: {
        some: {
          courseId: { in: courses.map((c) => c.id) },
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      items: {
        include: { course: { select: { title: true } } },
      },
      user: { select: { name: true, email: true } },
    },
  });

  const revenueByCourse = courses.map((c) => ({
    title: c.title,
    revenue: c.price * c._count.enrollments,
    students: c._count.enrollments,
    price: c.price,
  })).filter((c) => c.students > 0);

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <DollarSign className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Earnings</h1>
              <p className="mt-1 text-muted-foreground">
                Track your revenue and payouts
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                <DollarSign className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalEnrollments}</p>
                <p className="text-sm text-muted-foreground">Total Enrollments</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
                <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{publishedCount}</p>
                <p className="text-sm text-muted-foreground">Active Courses</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="mb-4 text-xl font-bold">Revenue by Course</h2>
            <div className="overflow-x-auto rounded-xl border">
              {revenueByCourse.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No earnings yet. Publish a course to start earning.
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Course</th>
                      <th className="px-4 py-3 text-left font-medium">Price</th>
                      <th className="px-4 py-3 text-left font-medium">Students</th>
                      <th className="px-4 py-3 text-left font-medium">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {revenueByCourse.map((c) => (
                      <tr key={c.title} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{c.title}</td>
                        <td className="px-4 py-3">{formatPrice(c.price)}</td>
                        <td className="px-4 py-3">{c.students}</td>
                        <td className="px-4 py-3 font-medium">{formatPrice(c.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">Recent Orders</h2>
            <div className="overflow-x-auto rounded-xl border">
              {orders.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">No orders yet</div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Student</th>
                      <th className="px-4 py-3 text-left font-medium">Course</th>
                      <th className="px-4 py-3 text-left font-medium">Amount</th>
                      <th className="px-4 py-3 text-left font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3">{order.user.name || order.user.email}</td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {order.items.map((i) => i.course.title).join(", ")}
                        </td>
                        <td className="px-4 py-3">{formatPrice(order.totalAmount)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5 text-muted-foreground">
                            <CalendarDays className="h-3.5 w-3.5" />
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </div>

        <section className="rounded-xl border bg-gradient-to-r from-primary/5 to-secondary/5 p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-lg bg-primary/10 p-3">
              <TrendingUp className="h-8 w-8 text-primary" />
            </div>
            <div>
              <p className="text-lg font-semibold">Estimated Total: {formatPrice(totalRevenue)}</p>
              <p className="text-sm text-muted-foreground">
                Based on {totalEnrollments} enrollment{totalEnrollments !== 1 ? "s" : ""} across {courses.length} course{courses.length !== 1 ? "s" : ""}
              </p>
            </div>
          </div>
        </section>
      </div>
    </>
  );

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
