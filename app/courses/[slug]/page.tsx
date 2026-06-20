import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import { formatPrice, formatDuration } from "@/lib/utils";
import { StarRating } from "@/components/ui/StarRating";
import { CurriculumAccordion } from "@/components/course/CurriculumAccordion";
import { AddToCartButton } from "@/components/course/AddToCartButton";
import { ReviewForm } from "@/components/course/ReviewForm";
import { Clock, BookOpen, Users, CheckCircle, ChevronRight, PlayCircle } from "lucide-react";

interface CoursePageProps {
  params: Promise<{ slug: string }>;
}

async function getCourse(slug: string) {
  const course = await db.course.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      instructor: { select: { id: true, name: true, avatar: true, bio: true } },
      category: { select: { name: true, slug: true } },
      sections: {
        orderBy: { order: "asc" },
        include: { lessons: { orderBy: { order: "asc" }, select: { id: true, title: true, duration: true, isFree: true, order: true } } },
      },
      reviews: {
        include: { user: { select: { name: true, avatar: true } } },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
      enrollments: { select: { id: true } },
      _count: { select: { enrollments: true, reviews: true, sections: true } },
    },
  });
  return course;
}

export default async function CourseDetailPage({ params }: CoursePageProps) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  const session = await getSession();
  let isEnrolled = false;
  if (session?.user) {
    const enrollment = await db.enrollment.findUnique({
      where: { userId_courseId: { userId: session.user.id!, courseId: course.id } },
      select: { id: true },
    });
    isEnrolled = !!enrollment;
  }
  let existingReview = null;
  if (session?.user && isEnrolled) {
    existingReview = await db.review.findUnique({
      where: { userId_courseId: { userId: session.user.id!, courseId: course.id } },
      select: { rating: true, comment: true },
    });
  }

  const firstLessonId = course.sections[0]?.lessons[0]?.id ?? null;
  const totalLessons = course.sections.reduce((acc, s) => acc + s.lessons.length, 0);
  const totalDuration = course.sections.reduce((acc, s) => acc + s.lessons.reduce((sum, l) => sum + (l.duration || 0), 0), 0);
  const avgRating = course.reviews.length > 0
    ? course.reviews.reduce((acc, r) => acc + r.rating, 0) / course.reviews.length
    : 0;

  return (
    <div>
      <section className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="container mx-auto px-4 py-12">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex flex-wrap gap-2 text-sm text-gray-300">
                <Link href="/courses" className="hover:text-white transition">Courses</Link>
                <ChevronRight className="h-4 w-4" />
                <Link href={`/courses?category=${course.category.slug}`} className="hover:text-white transition">{course.category.name}</Link>
              </div>
              <h1 className="text-3xl font-bold md:text-4xl">{course.title}</h1>
              <p className="text-lg text-gray-300">{course.description}</p>
              <div className="flex flex-wrap items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <StarRating rating={avgRating} />
                  <span className="ml-1 font-medium text-yellow-400">{avgRating.toFixed(1)}</span>
                  <span className="text-gray-400">({course._count.reviews} ratings)</span>
                </div>
                <span className="flex items-center gap-1"><Users className="h-4 w-4" />{course._count.enrollments} students</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" />{Math.floor(totalDuration / 3600)}h {Math.floor((totalDuration % 3600) / 60)}m</span>
                <span className="flex items-center gap-1"><BookOpen className="h-4 w-4" />{totalLessons} lessons</span>
                <span className="flex items-center gap-1"><PlayCircle className="h-4 w-4" />{course.level}</span>
              </div>
              <div className="flex items-center gap-3 border-t border-gray-700 pt-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
                  {(course.instructor.name?.[0] || "?").toUpperCase()}
                </div>
                <div>
                  <p className="font-medium">Created by <span className="text-primary">{course.instructor.name || "Anonymous"}</span></p>
                  {course.instructor.bio && <p className="text-sm text-gray-400">{course.instructor.bio}</p>}
                </div>
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="sticky top-20 overflow-hidden rounded-xl border border-gray-700 bg-gray-800 shadow-xl">
                <div className="relative aspect-video bg-gray-700">
                  {course.thumbnail ? (
                    <Image src={course.thumbnail} alt={course.title} fill className="object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center"><PlayCircle className="h-16 w-16 text-gray-500" /></div>
                  )}
                </div>
                <div className="p-6 space-y-4">
                  <div>
                    <span className="text-3xl font-bold">{course.price === 0 ? "Free" : formatPrice(course.price)}</span>
                    {course.price > 0 && <span className="ml-2 text-sm text-gray-400 line-through">{formatPrice(course.price * 1.5)}</span>}
                  </div>
                  <AddToCartButton
                    courseId={course.id}
                    title={course.title}
                    price={course.price}
                    thumbnail={course.thumbnail}
                    instructorName={course.instructor.name}
                    slug={course.slug}
                    isEnrolled={isEnrolled}
                    firstLessonId={firstLessonId}
                  />
                  <div className="space-y-3 text-sm">
                    <h4 className="font-medium">This course includes:</h4>
                    <ul className="space-y-2 text-gray-300">
                      <li className="flex items-start gap-2"><CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />{totalLessons} on-demand video lessons</li>
                      <li className="flex items-start gap-2"><CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />Full lifetime access</li>
                      <li className="flex items-start gap-2"><CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />Certificate of completion</li>
                      <li className="flex items-start gap-2"><CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />Mobile and TV access</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-12">
              <div>
                <h2 className="text-2xl font-bold">Course Curriculum</h2>
                <p className="mt-1 text-sm text-muted-foreground">{course._count.sections} sections • {totalLessons} lessons • {formatDuration(totalDuration)} total length</p>
                <div className="mt-6"><CurriculumAccordion sections={course.sections} /></div>
              </div>

              <div>
                <h2 className="text-2xl font-bold">Instructor</h2>
                <div className="mt-4 flex items-center gap-4 rounded-xl border bg-card p-6">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                    {(course.instructor.name?.[0] || "?").toUpperCase()}
                  </div>
                  <div>
                    <p className="text-lg font-medium">{course.instructor.name || "Anonymous"}</p>
                    {course.instructor.bio && <p className="mt-1 text-sm text-muted-foreground">{course.instructor.bio}</p>}
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-2xl font-bold">Student Reviews ({course.reviews.length})</h2>
                {isEnrolled && (
                  <div className="mt-6">
                    <ReviewForm courseId={course.id} existingReview={existingReview} />
                  </div>
                )}
                <div className="mt-6 space-y-4">
                  {course.reviews.length > 0 ? (
                    course.reviews.map((review) => (
                      <div key={review.id} className="rounded-xl border bg-card p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-medium">
                              {(review.user.name?.[0] || "?").toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium">{review.user.name || "Anonymous"}</p>
                              <StarRating rating={review.rating} size="sm" />
                            </div>
                          </div>
                        </div>
                        {review.comment && <p className="mt-3 text-sm text-muted-foreground">{review.comment}</p>}
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
