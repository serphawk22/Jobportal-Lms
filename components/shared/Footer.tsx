"use client";

import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  const isDashboardPage =
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/instructor/") ||
    pathname.startsWith("/student/");

  if (isDashboardPage) return null;

  return (
    <footer className="border-t border-neutral-200 dark:border-neutral-900 bg-neutral-50 dark:bg-[#000000]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
        <span className="text-sm font-extrabold text-neutral-800 dark:text-neutral-100">LMS</span>
        <p className="text-xs text-neutral-400 dark:text-neutral-600">
          © {new Date().getFullYear()} LMS Platform. All rights reserved.
        </p>
      </div>
    </footer>
  );
}