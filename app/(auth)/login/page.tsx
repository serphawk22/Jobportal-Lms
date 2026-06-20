"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { GraduationCap, Sparkles, BookOpen, Trophy } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function StudentLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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

    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setError("Invalid email or password");
      setIsLoading(false);
      return;
    }

    const sessionRes = await fetch("/api/auth/session");
    const session = await sessionRes.json();
    const role = (session?.user?.role || "STUDENT").toLowerCase();
    const roleDashboards: Record<string, string> = {
      admin: "/admin/dashboard",
      instructor: "/instructor/dashboard",
      student: "/student/dashboard",
    };
    router.replace(roleDashboards[role] || "/student/dashboard");
    router.refresh();
  };

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-center bg-gradient-to-br from-sky-600 via-blue-600 to-indigo-700 p-12 lg:flex">
        <div className="mx-auto max-w-md">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-white/20">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Learn without limits
          </h2>
          <p className="mt-2 text-lg text-blue-100">
            Build skills with expert instructors from around the world
          </p>

          <div className="mt-12 space-y-6">
            <div className="flex items-center gap-4 rounded-xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold text-white">500+ Courses</p>
                <p className="text-sm text-blue-100">From beginner to advanced</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20">
                <Trophy className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold text-white">Certificates</p>
                <p className="text-sm text-blue-100">Earn recognized credentials</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-xl bg-white/10 p-5 backdrop-blur-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/20">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-lg font-semibold text-white">Learn Anywhere</p>
                <p className="text-sm text-blue-100">Mobile-friendly platform</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex w-full items-center justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 text-center lg:text-left">
            <h1 className="text-2xl font-bold">Student Login</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Sign in to continue learning
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {error && (
              <div className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-sm font-medium">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register("email")}
                className="block w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-sm font-medium">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                {...register("password")}
                className="block w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition hover:bg-primary/90 disabled:opacity-50"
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

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="flex w-full items-center justify-center gap-3 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-medium transition hover:bg-accent"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4" />
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
              </svg>
              Google
            </button>

            <div className="space-y-2 text-center text-sm text-muted-foreground">
              <p>
                Don&apos;t have an account?{" "}
                <Link href="/register" className="font-medium text-primary hover:underline">Sign up</Link>
              </p>
              <div className="flex justify-center gap-4 text-xs">
                <Link href="/admin/login" className="text-muted-foreground hover:text-foreground">Admin</Link>
                <span className="text-muted-foreground/30">|</span>
                <Link href="/instructor/auth/login" className="text-muted-foreground hover:text-foreground">Instructor</Link>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
