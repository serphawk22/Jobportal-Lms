"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

/* ─── TextType Component ─── */

interface TextTypeProps {
  words: string[];
  speed?: number;
  deletionSpeed?: number;
  pauseDuration?: number;
}

function TextType({
  words,
  speed = 75,
  deletionSpeed = 45,
  pauseDuration = 1000,
}: TextTypeProps) {
  const [currentWord, setCurrentWord] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const targetWord = words[currentIndex % words.length];

    const timer = window.setTimeout(() => {
      if (!isDeleting) {
        if (currentWord === targetWord) {
          window.setTimeout(() => setIsDeleting(true), pauseDuration);
          return;
        }
        setCurrentWord(targetWord.slice(0, currentWord.length + 1));
        return;
      }

      if (currentWord === "") {
        setIsDeleting(false);
        setCurrentIndex((prev) => (prev + 1) % words.length);
        return;
      }

      setCurrentWord(targetWord.slice(0, currentWord.length - 1));
    }, isDeleting ? deletionSpeed : speed);

    return () => window.clearTimeout(timer);
  }, [currentWord, currentIndex, deletionSpeed, isDeleting, pauseDuration, speed, words]);

  return (
    <span
  style={{ backgroundImage: "var(--gradient-primary)" }}
  className="inline-flex items-center bg-clip-text text-transparent"
>
  {currentWord}
  <span
    className="ml-1 h-10 w-[3px] animate-pulse rounded-full"
    style={{ background: "var(--gradient-primary)" }}
  />
</span>
  );
}

/* ─── Types ─── */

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

/* ─── Typewriter words ─── */

const TYPED_WORDS = [
  "Without Limits",
  "New Skills",
  "Your Future",
  "With Experts",
];

/* ─── Main Component ─── */

export default function PremiumLandingPage({ courses: _courses }: { courses: CourseCardItem[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <main className="min-h-screen bg-white dark:bg-[#000000] text-neutral-800 dark:text-white transition-colors duration-300 antialiased font-sora">

      {/* ── Hero ── */}
      <section className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl font-extrabold tracking-tight text-neutral-800 dark:text-white sm:text-5xl lg:text-6xl font-sora"
        >
          Learn{" "}
          {mounted ? (
            <TextType
              words={TYPED_WORDS}
              speed={75}
              deletionSpeed={45}
              pauseDuration={1500}
            />
          ) : (
            /* SSR / pre-mount fallback — keeps layout stable */
            <span className="text-primary-600 dark:text-primary-400">Without Limits</span>
          )}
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
            className="rounded-sm bg-primary-600 dark:bg-primary-500 px-7 py-3.5 text-sm font-bold text-white hover:bg-primary-700 dark:hover:bg-primary-600 transition-colors shadow-md"
          >
            Browse Courses
          </Link>
          <Link
            href="/auth/register"
            className="rounded-sm border border-primary-300 dark:border-primary-700 px-7 py-3.5 text-sm font-bold text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900 transition-colors"
          >
            Get Started
          </Link>
        </motion.div>
      </section>

      
    </main>
  );
}