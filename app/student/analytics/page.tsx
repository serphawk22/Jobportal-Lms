'use client';

import { DashboardLayout } from '@/components/shared/DashboardLayout';
import { TrendingUp, Flame, BookOpen, Clock, Award } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <DashboardLayout role="STUDENT">
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950">
        
        {/* Header Section */}
        <div className="border-b bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 dark:from-blue-950/40 dark:via-indigo-950/40 dark:to-purple-950/40">
          <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight">Learning Analytics</h1>
                <p className="text-sm sm:text-base text-muted-foreground mt-2">Track your progress, goals, and achievements</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-12 sm:p-16 text-center">
          <Award className="h-14 w-14 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-2xl sm:text-3xl font-bold mb-2">No analytics data yet</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6">
            Start learning and your progress, goals, and activity will be tracked here.
          </p>
          <a
            href="/courses"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition"
          >
            Browse Courses
          </a>
        </div>
      </div>
      </div>
    </DashboardLayout>
  );
}
