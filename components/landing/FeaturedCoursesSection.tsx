import Link from "next/link";
import { CourseCard } from "@/components/course/CourseCard";
import type { CourseCardData } from "@/lib/course-queries";

interface FeaturedCoursesProps {
  courses: CourseCardData[];
}

export function FeaturedCoursesSection({ courses }: FeaturedCoursesProps) {
  return (
    <section className="px-4 py-16 sm:px-6 sm:py-20 md:py-24 md:px-8 bg-gradient-to-b from-gray-900 via-blue-900/10 to-gray-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center sm:mb-16">
          <div>
            <h2 className="mb-2 text-3xl font-bold text-white sm:text-4xl md:text-5xl">
              Featured Courses
            </h2>
            <p className="text-lg text-gray-400">Top-rated courses to get you started</p>
          </div>
          <Link
            href="/courses"
            className="whitespace-nowrap font-semibold text-blue-400 transition hover:text-blue-300"
          >
            View all courses →
          </Link>
        </div>

        {courses.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((course) => (
              <div key={course.id}>
                <CourseCard course={course} />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center">
            <p className="text-lg text-gray-400">No featured courses available yet.</p>
          </div>
        )}
      </div>
    </section>
  );
}
