"use client";

import { useAuthStore } from "@/store/authStore";
import { useAdminStats, useAdminUsers, useAdminCourses } from "@/hooks/useAuth";
import Link from "next/link";
import { Users, BookOpen, DollarSign, ShoppingCart, TrendingUp } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export default function AdminDashboardPage() {
  const { user } = useAuthStore();
  const { data: stats, isLoading } = useAdminStats();

  if (isLoading) {
    return <div className="flex min-h-[50vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p className="text-muted-foreground">Platform overview and management</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.totalUsers || 0}</p>
              <p className="text-sm text-muted-foreground">Total Users</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100">
              <BookOpen className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.totalCourses || 0}</p>
              <p className="text-sm text-muted-foreground">Total Courses</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100">
              <ShoppingCart className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{stats?.totalOrders || 0}</p>
              <p className="text-sm text-muted-foreground">Total Orders</p>
            </div>
          </div>
        </div>
        <div className="rounded-xl border p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100">
              <DollarSign className="h-5 w-5 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPrice(stats?.totalRevenue || 0)}</p>
              <p className="text-sm text-muted-foreground">Total Revenue</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <Link href="/admin/users" className="rounded-xl border p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Manage Users</h2>
              <p className="text-sm text-muted-foreground">View and manage platform users</p>
            </div>
            <Users className="h-8 w-8 text-muted-foreground/30" />
          </div>
        </Link>
        <Link href="/admin/courses" className="rounded-xl border p-6 hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Manage Courses</h2>
              <p className="text-sm text-muted-foreground">Approve and manage courses</p>
            </div>
            <BookOpen className="h-8 w-8 text-muted-foreground/30" />
          </div>
        </Link>
      </div>
    </div>
  );
}
