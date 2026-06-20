import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { ArrowLeft, Users, CalendarDays, Mail } from "lucide-react";

export default async function CourseStudentsPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;
  const userRole = session.user.role;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const course = await db.course.findUnique({
    where: { id },
    select: { id: true, title: true, instructorId: true, price: true, status: true },
  });

  if (!course || course.instructorId !== userId) redirect("/instructor/courses");

  const enrollments = await db.enrollment.findMany({
    where: { courseId: id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
          createdAt: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalRevenue = course.price * enrollments.length;

  const content = (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-4">
        <Link
          href="/instructor/courses"
          className="flex h-9 w-9 items-center justify-center rounded-lg border transition hover:bg-accent"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{course.title}</h1>
          <p className="text-sm text-muted-foreground">
            {enrollments.length} enrolled student{enrollments.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900/30">
              <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{enrollments.length}</p>
              <p className="text-xs text-muted-foreground">Enrolled Students</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
              <Mail className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{new Set(enrollments.map((e) => e.user.email)).size}</p>
              <p className="text-xs text-muted-foreground">Unique Emails</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
              <CalendarDays className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold">{enrollments.length > 0 ? formatPrice(totalRevenue) : formatPrice(0)}</p>
              <p className="text-xs text-muted-foreground">
                {course.price === 0 ? "Free Course" : "Estimated Revenue"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {enrollments.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-card p-12 text-center">
          <Users className="mx-auto h-10 w-10 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No students enrolled yet</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Students will appear here once they enroll in this course.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Student</th>
                <th className="px-4 py-3 text-left font-medium">Email</th>
                <th className="px-4 py-3 text-left font-medium">Enrolled</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {enrollments.map((enrollment) => (
                <tr key={enrollment.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-purple-500 text-sm font-bold text-white">
                        {enrollment.user.name?.[0]?.toUpperCase() || "?"}
                      </div>
                      <span className="font-medium">{enrollment.user.name || "Anonymous"}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{enrollment.user.email}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(enrollment.createdAt).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
