"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import { useAuthStore } from "@/store/authStore";
import { User, Save, Loader2, CheckCircle, XCircle } from "lucide-react";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  avatar: z.string().optional(),
  specialization: z.string().min(1, "Please select a specialization"),
  experience: z.coerce
    .number()
    .min(0, "Minimum 0 years")
    .max(50, "Maximum 50 years"),
  linkedin: z.string().url("Must be a valid URL"),
  bio_text: z
    .string()
    .min(50, "Bio must be at least 50 characters")
    .max(500, "Bio must not exceed 500 characters"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const specializations = [
  "Programming",
  "Design",
  "Business",
  "Marketing",
  "Data Science",
  "AI & Machine Learning",
  "Cloud Computing",
  "Cybersecurity",
  "Mobile Development",
  "DevOps",
  "Photography",
  "Music",
];

export default function InstructorProfilePage() {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/instructor/profile");
        if (!res.ok) throw new Error("Failed to load profile");
        const data = await res.json();
        reset({
          name: data.name || "",
          avatar: data.avatar || "",
          specialization: data.specialization || "",
          experience: data.experience || 0,
          linkedin: data.linkedin || "",
          bio_text: data.bio_text || "",
        });
      } catch {
        setError("Failed to load profile data");
      } finally {
        setFetching(false);
      }
    }
    loadProfile();
  }, [reset]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const res = await fetch("/api/instructor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to update profile");
      }

      const updated = await res.json();
      setUser({
        id: user?.id || "",
        name: updated.name,
        email: user?.email || "",
        role: "INSTRUCTOR",
        avatar: updated.avatar,
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (fetching) {
    return (
      <DashboardLayout role="INSTRUCTOR">
        <div className="flex min-h-[50vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="INSTRUCTOR">
      <div className="border-b bg-gradient-to-r from-primary/5 to-secondary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <User className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Profile Settings</h1>
              <p className="mt-1 text-muted-foreground">
                Manage your instructor profile and professional information
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto max-w-2xl px-4 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-950">
              <XCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          {success && (
            <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-600 dark:border-green-800 dark:bg-green-950">
              <CheckCircle className="h-4 w-4 shrink-0" />
              Profile updated successfully
            </div>
          )}

          <section className="rounded-xl border bg-card p-6">
            <h2 className="text-lg font-semibold">Personal Information</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Your name and avatar are visible to students
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Full Name</label>
                <input
                  type="text"
                  {...register("name")}
                  className="block w-full rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                {errors.name && (
                  <p className="text-xs text-red-500">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={user?.email || ""}
                  disabled
                  className="block w-full rounded-lg border bg-muted px-3 py-2.5 text-sm text-muted-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  Avatar URL
                </label>
                <input
                  type="url"
                  placeholder="https://example.com/avatar.jpg"
                  {...register("avatar")}
                  className="block w-full rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>
          </section>

          <section className="rounded-xl border bg-card p-6">
            <h2 className="text-lg font-semibold">Professional Information</h2>
            <p className="mb-4 text-sm text-muted-foreground">
              Your expertise and background help students choose your courses
            </p>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  Expertise / Specialization
                </label>
                <select
                  {...register("specialization")}
                  className="block w-full rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  <option value="">Select specialization</option>
                  {specializations.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {errors.specialization && (
                  <p className="text-xs text-red-500">
                    {errors.specialization.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  Years of Experience
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  placeholder="5"
                  {...register("experience")}
                  className="block w-full rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                {errors.experience && (
                  <p className="text-xs text-red-500">
                    {errors.experience.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">
                  LinkedIn Profile URL
                </label>
                <input
                  type="url"
                  placeholder="https://linkedin.com/in/yourprofile"
                  {...register("linkedin")}
                  className="block w-full rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                {errors.linkedin && (
                  <p className="text-xs text-red-500">
                    {errors.linkedin.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Short Bio</label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your teaching experience and expertise (50-500 characters)"
                  {...register("bio_text")}
                  className="block w-full rounded-lg border bg-background px-3 py-2.5 text-sm transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
                {errors.bio_text && (
                  <p className="text-xs text-red-500">
                    {errors.bio_text.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {isLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
