"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

interface CourseCardItem {
  title: string;
  description: string;
  price: number;
  thumbnail: string | null;
  instructor: { name: string; avatar: string | null };
  category: { name: string; slug: string };
  reviews: { rating: number }[];
  enrollments: { id: string }[];
  sections: { lessons: { id: string; duration: number | null }[] }[];
}

export default function PremiumLandingPage({ courses: _courses }: { courses: CourseCardItem[] }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDarkMode = mounted && resolvedTheme === "dark";

  return (
    <main className="min-h-screen bg-white dark:bg-[#0D0D0D] text-neutral-800 dark:text-white transition-colors duration-300 antialiased font-sora">
      <header className="sticky top-0 z-50 border-b border-neutral-200 dark:border-neutral-900 bg-white/95 dark:bg-[#0D0D0D]/95 backdrop-blur-xl transition-colors">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-8"
          />
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 font-sora"
          >
            <button
              type="button"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors"
            >
              {isDarkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </motion.div>
        </nav>
      </header>

      <section className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-extrabold tracking-tight text-neutral-800 dark:text-white sm:text-5xl lg:text-6xl font-sora"
        >
          Learn Without Limits
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-4 text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto font-sora"
        >
          Build skills with expert instructors. Browse courses and start learning today.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-8 flex flex-wrap justify-center gap-4"
        >
          <Link
            href="/courses"
            className="rounded-sm bg-blue-600 dark:bg-blue-500 px-7 py-3.5 text-sm font-bold text-white hover:bg-blue-700 dark:hover:bg-blue-600 transition-colors shadow-md"
          >
            Browse Courses
          </Link>
          <Link
            href="/auth/register"
            className="rounded-sm border border-neutral-300 dark:border-neutral-700 px-7 py-3.5 text-sm font-bold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
          >
            Get Started
          </Link>
        </motion.div>
      </section>

      <footer className="border-t border-neutral-200 dark:border-neutral-900 bg-neutral-50 dark:bg-[#0A0A0A] py-12 text-[11px] font-medium text-neutral-500 dark:text-neutral-500 font-sora">
        <div className="mx-auto max-w-7xl px-4 flex flex-col lg:flex-row items-center justify-between gap-6 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-sm font-extrabold text-neutral-800 dark:text-neutral-400 font-sora"
          >
            LMS Platform
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-center lg:text-right font-normal text-neutral-400 dark:text-neutral-600 font-sora"
          >
            All Rights Reserved.
          </motion.p>
        </div>
      </footer>
    </main>
  );
}
