import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { CourseBuilder } from "@/components/instructor/CourseBuilder";
import { PlusCircle } from "lucide-react";

export default async function NewCoursePage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const userRole = session.user.role;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });

  const content = (
    <>
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-primary/10 p-2">
              <PlusCircle className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Create New Course</h1>
              <p className="mt-1 text-muted-foreground">
                Build your course with sections, lessons, and media
              </p>
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <CourseBuilder initialData={null} categories={categories} isNew={true} />
      </div>
    </>
  );

  return <DashboardLayout role="INSTRUCTOR">{content}</DashboardLayout>;
}
