"use client";

import Link from "next/link";
import { useCourses, useCategories } from "@/hooks/useAuth";
import { formatPrice, truncate } from "@/lib/utils";
import { Star, Clock, User } from "lucide-react";

interface CourseCardProps {
  course: any;
}

export function CourseCard({ course }: CourseCardProps) {
  const price = course.isFree ? 0 : course.price;
  const avgRating = course.reviews?.length
    ? (course.reviews.reduce((a: number, r: any) => a + r.rating, 0) / course.reviews.length).toFixed(1)
    : null;

  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group overflow-hidden rounded-xl border bg-card hover:shadow-lg transition"
    >
      <div className="aspect-video bg-muted">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt={course.title}
            className="h-full w-full object-cover group-hover:scale-105 transition"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-muted-foreground/30">
            📚
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          {course.category?.name || "General"}
        </p>
        <h3 className="mt-1 font-semibold group-hover:text-primary transition">
          {truncate(course.title, 50)}
        </h3>
        <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
          {truncate(course.description || "", 80)}
        </p>
        {course.instructor && (
          <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
            <User className="h-3 w-3" /> {course.instructor.name}
          </p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {avgRating && (
              <span className="flex items-center gap-1 text-sm font-medium">
                <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                {avgRating}
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              {course._count?.enrollments || 0} students
            </span>
          </div>
          <p className="font-bold text-lg">
            {course.isFree ? "Free" : price > 0 ? formatPrice(price) : "Free"}
          </p>
        </div>
      </div>
    </Link>
  );
}
