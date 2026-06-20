"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  BookOpen,
  DollarSign,
  Star,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Stat {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: React.ElementType;
  gradient: string;
}

import type { Variants } from "framer-motion";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function StatSkeleton() {
  return (
    <div className="rounded-2xl border bg-card p-5 space-y-3 animate-pulse">
      <div className="h-4 w-20 rounded bg-muted" />
      <div className="h-8 w-32 rounded bg-muted" />
      <div className="h-3 w-24 rounded bg-muted" />
    </div>
  );
}

export function StatsCards() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stat[]>([]);

  useEffect(() => {
    async function fetchStats() {
      try {
        const res = await fetch("/api/instructor/dashboard");
        if (res.ok) {
          const data = await res.json();
          setStats([
            {
              label: "Total Students",
              value: data.totalStudents?.toLocaleString() ?? "0",
              change: data.studentsChange ?? "+12%",
              trend: "up",
              icon: Users,
              gradient: "from-violet-500/20 to-purple-500/10",
            },
            {
              label: "Total Courses",
              value: data.totalCourses?.toString() ?? "0",
              change: data.coursesChange ?? "+3",
              trend: "up",
              icon: BookOpen,
              gradient: "from-blue-500/20 to-cyan-500/10",
            },
            {
              label: "Total Revenue",
              value:
                data.totalRevenue != null
                  ? `$${data.totalRevenue.toLocaleString()}`
                  : "$0",
              change: data.revenueChange ?? "+8%",
              trend: "up",
              icon: DollarSign,
              gradient: "from-emerald-500/20 to-green-500/10",
            },
            {
              label: "Average Rating",
              value: data.averageRating?.toFixed(1) ?? "0.0",
              change: data.ratingChange ?? "0.0",
              trend: data.ratingChange?.startsWith("+") ? "up" : "down",
              icon: Star,
              gradient: "from-amber-500/20 to-orange-500/10",
            },
          ]);
        }
      } catch {
        // fallback
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {stats.map((stat) => {
        const Icon = stat.icon;
        const TrendIcon = stat.trend === "up" ? TrendingUp : TrendingDown;
        return (
          <motion.div
            key={stat.label}
            variants={itemVariants}
            className={cn(
              "relative overflow-hidden rounded-2xl border bg-gradient-to-br p-5 transition-shadow hover:shadow-lg",
              stat.gradient
            )}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold tracking-tight">{stat.value}</p>
              </div>
              <div className="rounded-xl bg-background/80 p-2.5 shadow-sm backdrop-blur-sm">
                <Icon className="h-5 w-5 text-foreground" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-xs">
              <TrendIcon
                className={cn(
                  "h-3.5 w-3.5",
                  stat.trend === "up" ? "text-emerald-500" : "text-red-500"
                )}
              />
              <span
                className={cn(
                  "font-medium",
                  stat.trend === "up" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
                )}
              >
                {stat.change}
              </span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
