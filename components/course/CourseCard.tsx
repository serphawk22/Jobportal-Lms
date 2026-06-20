"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { BookOpen, Clock, Star, Heart, Users } from "lucide-react";
import { formatPrice, truncate } from "@/lib/utils";
import type { CourseCardData } from "@/lib/course-queries";

interface CourseCardProps {
  course: CourseCardData;
  index?: number;
}

function RatingBadge({ rating, count }: { rating: number; count: number }) {
  if (count === 0) return <span className="text-xs font-medium text-emerald-400">New</span>;
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        <span className="text-sm font-semibold text-amber-400">{rating.toFixed(1)}</span>
      </div>
      <span className="text-xs text-white/40">({count.toLocaleString()})</span>
    </div>
  );
}

export function CourseCard({ course, index = 0 }: CourseCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { status } = useSession();
  const router = useRouter();
  const hours = Math.floor(course.totalDuration / 3600);
  const isBestseller = course.totalEnrollments > 500;

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch(`/api/wishlist?courseId=${course.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.wishlisted) setIsWishlisted(true);
      })
      .catch(() => {});
  }, [course.id, status]);

  const toggleWishlist = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (status !== "authenticated") {
        router.push("/auth/login");
        return;
      }
      setLoading(true);
      try {
        if (isWishlisted) {
          const res = await fetch(`/api/wishlist?courseId=${course.id}`, {
            method: "DELETE",
          });
          if (res.ok) setIsWishlisted(false);
        } else {
          const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ courseId: course.id }),
          });
          if (res.ok) setIsWishlisted(true);
        }
      } catch {
      } finally {
        setLoading(false);
      }
    },
    [course.id, isWishlisted, status, router],
  );

  const navigateToCourse = () => {
    router.push(`/courses/${course.slug}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
    >
      <div className="group relative overflow-hidden rounded-2xl border border-white/5 bg-[#0F172A] transition-all duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 cursor-pointer">
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden bg-[#020617]" onClick={navigateToCourse}>
          {course.thumbnail ? (
            <Image
              src={course.thumbnail}
              alt={course.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-all duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 via-purple-500/10 to-orange-500/10">
              <BookOpen className="h-12 w-12 text-white/20" />
            </div>
          )}

          {/* Category badge */}
          <div className="absolute left-3 top-3">
            <span className="inline-block rounded-lg border border-white/10 bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-md">
              {course.category.name}
            </span>
          </div>

          {/* Bestseller badge */}
          {isBestseller && (
            <div className="absolute right-3 top-3">
              <span className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-amber-500/90 to-orange-500/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-amber-500/20">
                <Star className="h-3 w-3 fill-white" />
                Bestseller
              </span>
            </div>
          )}

          {/* Wishlist button */}
          <button
            onClick={toggleWishlist}
            disabled={loading}
            className="absolute right-3 bottom-3 z-10 flex h-8 w-8 items-center justify-center rounded-xl bg-black/60 text-white/70 backdrop-blur-md transition hover:bg-black/80 hover:text-white"
          >
            <Heart className={`h-4 w-4 transition ${isWishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>

          {/* Hover gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* Content */}
        <div className="p-4 sm:p-5" onClick={navigateToCourse}>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white transition-colors duration-200 group-hover:text-primary sm:text-base">
            {truncate(course.title, 55)}
          </h3>

          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-primary to-purple-500 text-[8px] font-bold text-white">
              {course.instructor.name?.[0] || "?"}
            </div>
            <span className="text-xs text-white/50">{course.instructor.name ?? "Anonymous"}</span>
          </div>

          <div className="mt-3">
            <RatingBadge rating={course.avgRating} count={course.totalReviews} />
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
            <div className="flex items-center gap-3 text-xs text-white/40">
              <span className="flex items-center gap-1">
                <BookOpen className="h-3.5 w-3.5" />
                {course.totalLessons}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {hours}h
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {course.totalEnrollments.toLocaleString()}
              </span>
            </div>
            <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-base font-bold text-transparent">
              {course.price === 0 ? "Free" : formatPrice(course.price)}
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
