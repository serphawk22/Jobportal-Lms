import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import Link from "next/link";
import { Users, BookOpen, DollarSign, TrendingUp } from "lucide-react";
import { PendingCoursesTable } from "./PendingCoursesTable";
import { RevenueChart } from "./RevenueChart";

async function getAdminData() {
  const queries = [
    db.user.count(),
    db.course.count(),
    db.enrollment.count(),
    db.order.aggregate({ _sum: { totalAmount: true } }),
    db.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    db.course.findMany({
      where: { status: "DRAFT" },
      include: {
        instructor: { select: { name: true, email: true } },
        _count: { select: { sections: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    db.order.findMany({
      where: {
        status: "COMPLETED",
        createdAt: {
          gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        },
      },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true, totalAmount: true },
    }),
  ];

  const results = await Promise.allSettled(queries);

  const totalUsers = results[0].status === "fulfilled" ? Number(results[0].value) : 0;
  const totalCourses = results[1].status === "fulfilled" ? Number(results[1].value) : 0;
  const totalEnrollments = results[2].status === "fulfilled" ? Number(results[2].value) : 0;
  const totalRevenue = results[3].status === "fulfilled"
    ? Number((results[3].value as { _sum?: { totalAmount?: number | null } })._sum?.totalAmount ?? 0)
    : 0;
  const recentUsers = results[4].status === "fulfilled"
    ? (results[4].value as Array<{ id: string; name: string | null; email: string; role: string; createdAt: Date }>)
    : [];
  const pendingCourses = results[5].status === "fulfilled"
    ? (results[5].value as Array<{ id: string; title: string; status: string; instructor: { name: string | null; email: string | null }; _count: { sections: number } }>)
    : [];
  const revenueData = results[6].status === "fulfilled"
    ? (results[6].value as Array<{ createdAt: Date; totalAmount: number | null }>)
    : [];

  const revenueByDay: Record<string, number> = {};
  for (let i = 0; i < 30; i++) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().split("T")[0];
    revenueByDay[key] = 0;
  }

  for (const order of revenueData) {
    if (!order?.createdAt) continue;
    const key = order.createdAt.toISOString().split("T")[0];
    if (revenueByDay[key] !== undefined) {
      revenueByDay[key] += Number(order.totalAmount || 0);
    }
  }

  if (results.some((result) => result.status === "rejected")) {
    console.warn("[admin dashboard] Using fallback data because the database is unavailable:", results.filter((result) => result.status === "rejected"));
  }

  return {
    totalUsers,
    totalCourses,
    totalEnrollments,
    totalRevenue,
    recentUsers,
    pendingCourses,
    revenueChart: Object.entries(revenueByDay)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, amount]) => ({ date, amount })),
  };
}

export default async function AdminDashboardPage() {
  const t0 = performance.now();
  const session = await getSession();
  console.log("[dashboard] getSession took", performance.now() - t0, "ms");

  if (!session?.user) {
    console.log("No session, redirecting to /login");
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    console.log("Not admin (role:", session.user.role, "), redirecting to /login");
    redirect("/login");
  }

  const data = await getAdminData();

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="mt-2 text-muted-foreground">
            Manage your platform
          </p>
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
            <h2 className="mb-4 text-xl font-bold">Recent Signups</h2>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Name</th>
                    <th className="px-4 py-3 text-left font-medium">Email</th>
                    <th className="px-4 py-3 text-left font-medium">Role</th>
                    <th className="px-4 py-3 text-left font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.recentUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium">
                        {user.name || "N/A"}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {user.email}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            user.role === "ADMIN"
                              ? "danger"
                              : user.role === "INSTRUCTOR"
                              ? "warning"
                              : "default"
                          }
                        >
                          {user.role}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {user.createdAt.toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-xl font-bold">Revenue (Last 30 Days)</h2>
            <div className="rounded-xl border bg-card p-6">
              <RevenueChart data={data.revenueChart} />
            </div>
          </section>
        </div>

        <section>
          <h2 className="mb-4 text-xl font-bold">
            Pending Courses ({data.pendingCourses.length})
          </h2>
          <PendingCoursesTable courses={data.pendingCourses} />
        </section>
      </div>
    </>
  );

  return <DashboardLayout role="ADMIN">{content}</DashboardLayout>;
}
