import { db } from "@/lib/db";
import { Prisma } from "@prisma/client";

/* ─── TypeScript Interfaces ───────────────────────────────── */

export interface CourseCardData {
  id: string;
  title: string;
  slug: string;
  price: number;
  thumbnail: string | null;
  level: string;
  instructor: { name: string | null };
  category: { name: string; slug: string };
  avgRating: number;
  totalReviews: number;
  totalEnrollments: number;
  totalLessons: number;
  totalDuration: number;
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
}

export interface CoursesResult {
  courses: CourseCardData[];
  categories: CategoryData[];
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface PlatformStats {
  totalCourses: number;
  totalStudents: number;
  totalInstructors: number;
  totalReviews: number;
}

export interface CourseFilters {
  category?: string;
  level?: string;
  price?: string;
  rating?: string;
  sort?: string;
  q?: string;
  page?: string;
}

/* ─── Query Builder ──────────────────────────────────────── */

function buildWhere(filters: CourseFilters): Prisma.CourseWhereInput {
  const where: Prisma.CourseWhereInput = { status: "PUBLISHED" };

  if (filters.category) {
    where.category = { slug: filters.category };
  }

  if (filters.level) {
    where.level = filters.level.toUpperCase() as any;
  }

  if (filters.price === "free") {
    where.price = 0;
  } else if (filters.price === "paid") {
    where.price = { gt: 0 };
  }

  if (filters.rating) {
    const minRating = parseInt(filters.rating);
    if (!isNaN(minRating) && minRating > 0 && minRating <= 5) {
      // Can't filter by aggregate in Prisma directly without raw SQL.
      // We'll apply the filter post-query in the service layer.
      // This is stored for post-processing.
    }
  }

  if (filters.q) {
    const q = filters.q.trim();
    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
      ];
    }
  }

  return where;
}

function buildOrderBy(sort?: string): Prisma.CourseOrderByWithRelationInput {
  switch (sort) {
    case "popular":
      return { enrollments: { _count: "desc" } };
    case "oldest":
      return { createdAt: "asc" };
    case "price-asc":
      return { price: "asc" };
    case "price-desc":
      return { price: "desc" };
    case "rating":
      return { reviews: { _count: "desc" } };
    default:
      return { createdAt: "desc" };
  }
}

/* ─── Main Query Function ────────────────────────────────── */

export async function getCourses(filters: CourseFilters): Promise<CoursesResult> {
  const page = Math.max(1, parseInt(filters.page || "1"));
  const limit = 12;
  const skip = (page - 1) * limit;

  const where = buildWhere(filters);
  const orderBy = buildOrderBy(filters.sort);

  /* Step 1 — Fetch courses with lightweight selects (no nested arrays) */
  const courses = await db.course.findMany({
    where,
    select: {
      id: true,
      title: true,
      slug: true,
      price: true,
      thumbnail: true,
      level: true,
      instructor: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      _count: { select: { enrollments: true, reviews: true } },
    },
    orderBy,
    skip,
    take: limit,
  });

  if (courses.length === 0) {
    return {
      courses: [],
      categories: [],
      total: 0,
      totalPages: 0,
      currentPage: page,
      limit,
    };
  }

  const courseIds = courses.map((c) => c.id);

  /* Step 2 — Aggregate reviews (avg rating) in a single query */
  const ratingAggs = await db.review.groupBy({
    by: ["courseId"],
    _avg: { rating: true },
    where: { courseId: { in: courseIds } },
  });
  const ratingMap = new Map(ratingAggs.map((r) => [r.courseId, r._avg.rating ?? 0]));

  /* Step 3 — Aggregate lessons (count + duration) in two targeted queries */
  const lessonAggs = await db.lesson.groupBy({
    by: ["sectionId"],
    _count: { id: true },
    _sum: { duration: true },
    where: { section: { courseId: { in: courseIds } } },
  });

  const sectionToCourse = await db.section.findMany({
    where: { courseId: { in: courseIds } },
    select: { id: true, courseId: true },
  });
  const sectionCourseMap = new Map(sectionToCourse.map((s) => [s.id, s.courseId]));

  const lessonMap = new Map<string, { count: number; duration: number }>();
  for (const agg of lessonAggs) {
    const courseId = sectionCourseMap.get(agg.sectionId);
    if (!courseId) continue;
    const existing = lessonMap.get(courseId) ?? { count: 0, duration: 0 };
    existing.count += agg._count.id;
    existing.duration += agg._sum.duration ?? 0;
    lessonMap.set(courseId, existing);
  }

  /* Step 4 — Post-filter by rating if needed */
  const minRating = filters.rating ? parseInt(filters.rating) : 0;
  const filtered = courses
    .map((c) => ({
      id: c.id,
      title: c.title,
      slug: c.slug,
      price: c.price,
      thumbnail: c.thumbnail,
      level: c.level,
      instructor: c.instructor,
      category: c.category,
      avgRating: ratingMap.get(c.id) ?? 0,
      totalReviews: c._count.reviews,
      totalEnrollments: c._count.enrollments,
      totalLessons: lessonMap.get(c.id)?.count ?? 0,
      totalDuration: lessonMap.get(c.id)?.duration ?? 0,
    }))
    .filter((c) => c.avgRating >= minRating);

  /* Step 5 — Total count (used for pagination) */
  const total = await db.course.count({ where });

  /* Step 6 — Categories for the filter sidebar */
  const categories = await db.category.findMany({
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  });

  return {
    courses: filtered,
    categories,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    limit,
  };
}

export async function getPlatformStats(): Promise<PlatformStats> {
  const [totalCourses, studentsCount, instructorsCount, reviewsCount] = await Promise.all([
    db.course.count({ where: { status: "PUBLISHED" } }),
    db.enrollment.count(),
    db.user.count({ where: { role: "INSTRUCTOR" } }),
    db.review.count(),
  ]);
  return {
    totalCourses,
    totalStudents: studentsCount,
    totalInstructors: instructorsCount,
    totalReviews: reviewsCount,
  };
}

export async function getPopularCourses(limit = 8): Promise<CourseCardData[]> {
  const courses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      slug: true,
      price: true,
      thumbnail: true,
      level: true,
      instructor: { select: { name: true } },
      category: { select: { name: true, slug: true } },
      _count: { select: { enrollments: true, reviews: true } },
    },
    orderBy: { enrollments: { _count: "desc" } },
    take: limit,
  });

  const courseIds = courses.map((c) => c.id);

  const ratingAggs = await db.review.groupBy({
    by: ["courseId"],
    _avg: { rating: true },
    where: { courseId: { in: courseIds } },
  });
  const ratingMap = new Map(ratingAggs.map((r) => [r.courseId, r._avg.rating ?? 0]));

  const lessonAggs = await db.lesson.groupBy({
    by: ["sectionId"],
    _count: { id: true },
    _sum: { duration: true },
    where: { section: { courseId: { in: courseIds } } },
  });

  const sectionToCourse = await db.section.findMany({
    where: { courseId: { in: courseIds } },
    select: { id: true, courseId: true },
  });
  const sectionCourseMap = new Map(sectionToCourse.map((s) => [s.id, s.courseId]));

  const lessonMap = new Map<string, { count: number; duration: number }>();
  for (const agg of lessonAggs) {
    const courseId = sectionCourseMap.get(agg.sectionId);
    if (!courseId) continue;
    const existing = lessonMap.get(courseId) ?? { count: 0, duration: 0 };
    existing.count += agg._count.id;
    existing.duration += agg._sum.duration ?? 0;
    lessonMap.set(courseId, existing);
  }

  return courses.map((c) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    price: c.price,
    thumbnail: c.thumbnail,
    level: c.level,
    instructor: c.instructor,
    category: c.category,
    avgRating: ratingMap.get(c.id) ?? 0,
    totalReviews: c._count.reviews,
    totalEnrollments: c._count.enrollments,
    totalLessons: lessonMap.get(c.id)?.count ?? 0,
    totalDuration: lessonMap.get(c.id)?.duration ?? 0,
  }));
}
