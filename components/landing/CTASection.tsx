'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function CTASection() {
  return (
    <section
      className="py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-7xl rounded-[32px] border border-white/10 bg-[linear-gradient(135deg,#111827_0%,#312e81_45%,#1e293b_100%)] p-8 shadow-2xl shadow-indigo-950/30 sm:p-12 lg:p-16">
        <div
          className="relative group"
        >
          <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-1000"></div>
          <div className="relative bg-gray-900 rounded-2xl p-8 sm:p-12 md:p-16 text-center border border-gray-800">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6">
              Launch your next career with an AI-first LMS.
            </h2>
            <p className="text-lg sm:text-xl text-gray-300 mb-8 sm:mb-10 max-w-2xl mx-auto">
              Create a learning experience worthy of world-class teams: curated courses, mentor-led paths, beautiful dashboards, and intelligent recommendations.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/register"
                className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-3 px-8 rounded-lg transition transform hover:scale-105"
              >
                Sign Up For Free <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 border-2 border-blue-400 text-blue-400 hover:bg-blue-400/10 font-semibold py-3 px-8 rounded-lg transition"
              >
                Explore Courses <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
