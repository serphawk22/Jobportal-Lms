import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { BookOpen } from "lucide-react";
import { CoursesManager } from "./CoursesManager";

export default async function AdminCoursesPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/login");

  return (
    <DashboardLayout role="ADMIN">
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <BookOpen className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Manage Courses</h1>
              <p className="mt-1 text-muted-foreground">
                Review, approve, and manage all courses on the platform
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <CoursesManager />
      </div>
    </DashboardLayout>
  );
}
