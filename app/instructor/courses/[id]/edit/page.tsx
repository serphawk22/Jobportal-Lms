import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { CourseBuilder } from "@/components/instructor/CourseBuilder";

interface EditCoursePageProps {
  params: Promise<{ id: string }>;
}

async function getCourseData(courseId: string, instructorId: string) {
  const course = await db.course.findFirst({
    where: { id: courseId, instructorId },
    include: {
      category: { select: { id: true, name: true } },
      sections: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
      },
    },
  });

  return course;
}

export default async function EditCoursePage(props: EditCoursePageProps) {
  const params = await props.params;
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const userId = session.user.id!;
  const userRole = session.user.role!;
  if (userRole !== "INSTRUCTOR") redirect("/dashboard");

  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
  });

  const course = await getCourseData(params.id, userId);
  if (!course && params.id !== "new") notFound();

  const isNew = params.id === "new";

  return (
    <div className="min-h-screen">
      <div className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold">
            {isNew ? "Create New Course" : "Edit Course"}
          </h1>
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <CourseBuilder
          initialData={
            course
              ? {
                  id: course.id,
                  title: course.title,
                  slug: course.slug,
                  description: course.description,
                  price: course.price,
                  thumbnail: course.thumbnail,
                  level: course.level,
                  status: course.status,
                  categoryId: course.categoryId,
                  sections: course.sections.map((s) => ({
                    id: s.id,
                    title: s.title,
                    order: s.order,
                    lessons: s.lessons.map((l) => ({
                      id: l.id,
                      title: l.title,
                      videoUrl: l.videoUrl,
                      duration: l.duration,
                      isFree: l.isFree,
                      order: l.order,
                    })),
                  })),
                }
              : null
          }
          categories={categories}
          isNew={isNew}
        />
      </div>
    </div>
  );
}
