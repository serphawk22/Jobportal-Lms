import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getSession } from "@/lib/session";
import PremiumLandingPage from "@/components/landing/PremiumLandingPage";

async function getFeaturedCourses() {
  try {
    const courses = await db.course.findMany({
      where: { status: "PUBLISHED" },
      include: {
        instructor: { select: { name: true, avatar: true } },
        category: { select: { name: true, slug: true } },
        reviews: { select: { rating: true } },
        enrollments: { select: { id: true } },
        sections: {
          include: { lessons: { select: { id: true, duration: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    });

    return courses;
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const session = await getSession();
  if (session?.user) {
    redirect("/dashboard");
  }

  const featuredCourses = await getFeaturedCourses();

  return <PremiumLandingPage courses={featuredCourses} />;
}
