"use client";

import { motion } from "framer-motion";

function SkeletonBlock({ className }: { className?: string }) {
  return (
    <div className={`animate-pulse rounded-xl bg-white/5 ${className ?? ""}`} />
  );
}

export function CourseSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          className="overflow-hidden rounded-2xl border border-white/5 bg-[#0F172A]"
        >
          <SkeletonBlock className="aspect-video w-full rounded-none" />
          <div className="space-y-3 p-4 sm:p-5">
            <SkeletonBlock className="h-4 w-3/4" />
            <SkeletonBlock className="h-3 w-1/2" />
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, j) => (
                <SkeletonBlock key={j} className="h-3 w-3 rounded-full" />
              ))}
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-3">
              <div className="flex gap-3">
                <SkeletonBlock className="h-3 w-12" />
                <SkeletonBlock className="h-3 w-10" />
              </div>
              <SkeletonBlock className="h-4 w-14" />
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="space-y-8 py-16 sm:py-20 lg:py-24">
      <div className="space-y-4 text-center">
        <SkeletonBlock className="mx-auto h-6 w-40" />
        <SkeletonBlock className="mx-auto h-12 w-96 max-w-full" />
        <SkeletonBlock className="mx-auto h-5 w-72" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <SkeletonBlock key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function FilterSkeleton() {
  return (
    <div className="space-y-5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <SkeletonBlock className="h-4 w-24" />
          {Array.from({ length: 4 }).map((_, j) => (
            <SkeletonBlock key={j} className="h-8 w-full" />
          ))}
        </div>
      ))}
    </div>
  );
}
