"use client";

import Link from "next/link";
import { useCourses, useCategories } from "@/hooks/useAuth";
import { ArrowRight, Star, Users, PlayCircle, Search } from "lucide-react";
import { formatPrice, truncate } from "@/lib/utils";
import { CourseCard } from "@/components/course/CourseCard";

export default function HomePage() {
  const { data: coursesData } = useCourses({ limit: 6, status: "PUBLISHED" });
  const { data: categories } = useCategories();
  const courses = coursesData?.data || [];

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-20 md:py-32">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
              Learn from the best, anytime, anywhere.
            </h1>
            <p className="mt-6 text-lg text-primary-foreground/80 md:text-xl">
              Explore thousands of courses taught by expert instructors. Build new skills and advance your career.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-primary shadow-lg hover:bg-white/90"
              >
                Browse Courses <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auth/register"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary-foreground/30 px-6 py-3 font-semibold hover:bg-primary-foreground/10"
              >
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="text-2xl font-bold md:text-3xl">Popular Categories</h2>
        <p className="mt-2 text-muted-foreground">Discover courses by topic</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
          {(categories || []).slice(0, 5).map((cat: any) => (
            <Link
              key={cat.id}
              href={`/courses?category=${cat.slug}`}
              className="group rounded-xl border p-6 text-center hover:border-primary hover:shadow-md transition"
            >
              <h3 className="font-semibold group-hover:text-primary transition">{cat.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{cat.description || "Explore courses"}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="bg-muted/30 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold md:text-3xl">Featured Courses</h2>
              <p className="mt-2 text-muted-foreground">Top-rated courses to get you started</p>
            </div>
            <Link href="/courses" className="hidden sm:flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course: any) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link href="/courses" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
              View All Courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid gap-8 md:grid-cols-3 text-center">
          <div className="rounded-xl border p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <PlayCircle className="h-6 w-6 text-primary" />
            </div>
            <p className="mt-4 text-3xl font-bold">{courses.length}+</p>
            <p className="text-muted-foreground">Courses</p>
          </div>
          <div className="rounded-xl border p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <p className="mt-4 text-3xl font-bold">1,000+</p>
            <p className="text-muted-foreground">Students</p>
          </div>
          <div className="rounded-xl border p-8">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Star className="h-6 w-6 text-primary" />
            </div>
            <p className="mt-4 text-3xl font-bold">4.8</p>
            <p className="text-muted-foreground">Average Rating</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-primary-foreground">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h2 className="text-3xl font-bold">Ready to start learning?</h2>
          <p className="mt-4 text-lg text-primary-foreground/80">Join thousands of students already learning on CourseHub.</p>
          <Link
            href="/auth/register"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-8 py-3 font-semibold text-primary hover:bg-white/90"
          >
            Get Started for Free <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
