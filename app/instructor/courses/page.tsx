import { redirect } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { Plus, BookOpen, Users, Eye, UserCheck } from "lucide-react";

export default async function InstructorCoursesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;
  const userRole = session.user.role;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const courses = await db.course.findMany({
    where: { instructorId: userId },
    include: {
      _count: { select: { enrollments: true, sections: true } },
      category: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalEnrollments = courses.reduce((s, c) => s + c._count.enrollments, 0);
  const publishedCount = courses.filter((c) => c.status === "PUBLISHED").length;

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">My Courses</h1>
              <p className="mt-1 text-muted-foreground">
                {courses.length} course{courses.length !== 1 ? "s" : ""} ({publishedCount} published)
              </p>
            </div>
            <Link
              href="/instructor/courses/new"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition"
            >
              <Plus className="h-4 w-4" />
              New Course
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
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
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{totalEnrollments}</p>
                <p className="text-sm text-muted-foreground">Total Students</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900/30">
                <Eye className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <p className="text-2xl font-bold">{publishedCount}</p>
                <p className="text-sm text-muted-foreground">Published</p>
              </div>
            </div>
          </div>
        </div>

        {courses.length === 0 ? (
          <div className="rounded-xl border bg-card p-12 text-center">
            <BookOpen className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-3 text-lg font-medium">No courses yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first course to start teaching.
            </p>
            <Link
              href="/instructor/courses/new"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition"
            >
              <Plus className="h-4 w-4" />
              Create Course
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium">Course</th>
                  <th className="px-4 py-3 text-left font-medium">Category</th>
                  <th className="px-4 py-3 text-left font-medium">Status</th>
                  <th className="px-4 py-3 text-left font-medium">Price</th>
                    <th className="px-4 py-3 text-center font-medium">Students</th>
                  <th className="px-4 py-3 text-left font-medium">Lessons</th>
                  <th className="px-4 py-3 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {courses.map((course) => (
                  <tr key={course.id} className="hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{course.title}</td>
                    <td className="px-4 py-3 text-muted-foreground">{course.category.name}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          course.status === "PUBLISHED" ? "success" :
                          course.status === "DRAFT" ? "warning" : "default"
                        }
                      >
                        {course.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      {course.price === 0 ? "Free" : formatPrice(course.price)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Link
                        href={`/instructor/courses/${course.id}/students`}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-primary transition hover:bg-primary/10"
                      >
                        <UserCheck className="h-3.5 w-3.5" />
                        {course._count.enrollments}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{course._count.sections}</td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/instructor/courses/${course.id}/edit`}
                        className="text-primary hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
