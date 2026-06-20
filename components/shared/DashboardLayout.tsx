"use client";

import { ReactNode } from "react";

interface DashboardLayoutProps {
  children: ReactNode;
  role?: "ADMIN" | "INSTRUCTOR" | "STUDENT";
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <main className="flex-1">
      {children}
    </main>
  );
}
