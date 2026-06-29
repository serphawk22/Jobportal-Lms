"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn, signOut } from "next-auth/react";
import Link from "next/link";
import { Eye, EyeOff, BookOpen, Users, BarChart3, GraduationCap } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function InstructorLoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid email or password");
        setIsLoading(false);
        return;
      }

      const res = await fetch("/api/auth/session");
      const session = await res.json();
      const role: string = session?.user?.role ?? "";

      if (role !== "INSTRUCTOR") {
        await signOut({ redirect: false });
        setError("Access denied. Instructor account required.");
        setIsLoading(false);
        return;
      }

      window.location.href = "/instructor/dashboard";
    } catch {
      setError("Connection error. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-center bg-gradient-to-br from-primary-900 via-primary-900 to-primary-900 p-12 lg:flex">
        <div className="mx-auto max-w-md">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/20">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Teach & inspire
          </h2>
          <p className="mt-2 text-lg text-indigo-200">
            Share your knowledge with thousands of learners worldwide
          </p>

          <div className="mt-12 space-y-6">
            <div className="flex items-center gap-4 rounded-xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-violet-500/30">
                <Users className="h-6 w-6 text-violet-200" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">10K+</p>
                <p className="text-sm text-indigo-200">Students enrolled</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-500/30">
                <BookOpen className="h-6 w-6 text-emerald-200" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">500+</p>
                <p className="text-sm text-indigo-200">Courses published</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-amber-500/30">
                <BarChart3 className="h-6 w-6 text-amber-200" />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">₹50K avg</p>
                <p className="text-sm text-indigo-200">Monthly earnings</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center bg-white justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <h1 className="text-2xl font-bold text-gray-900">Instructor Portal</h1>
            <p className="mt-1 text-sm text-gray-500">
              Sign in to manage your courses and earnings
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="instructor@example.com"
                {...register("email")}
                className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  {...register("password")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-primary-700 hover:to-primary-700 disabled:opacity-50"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            <div className="space-y-2 text-center text-sm text-gray-500">
              <p>
                New instructor?{" "}
                <Link href="/instructor/auth/register" className="font-medium text-primary-600 transition-colors hover:text-violet-700">
                  Apply here
                </Link>
              </p>
              <p>
                <Link href="/auth/login" className="font-medium text-primary-600 transition-colors hover:text-violet-700">
                  Student? Login here
                </Link>
              </p>
              <p className="text-xs">
                <Link href="/admin/login" className="text-gray-400 hover:text-gray-600">
                  Admin login
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
