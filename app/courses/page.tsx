import { getCourses, getPopularCourses, type CourseFilters } from "@/lib/course-queries";
import { CoursesClient } from "@/components/course/CoursesClient";

interface CoursesPageProps {
  searchParams: Promise<CourseFilters>;
}

export default async function CoursesPage({ searchParams }: CoursesPageProps) {
  const filters = await searchParams;
  const [data, popularCourses] = await Promise.all([
    getCourses(filters),
    getPopularCourses(),
  ]);

  return (
    <CoursesClient
      courses={data.courses}
      categories={data.categories}
      total={data.total}
      totalPages={data.totalPages}
      currentPage={data.currentPage}
      popularCourses={popularCourses}
    />
  );
}
