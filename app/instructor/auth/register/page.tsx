"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Eye, EyeOff, CheckCircle, ArrowLeft, ArrowRight } from "lucide-react";

const API = "/api";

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

const step1Schema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Invalid email address"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Must contain at least one uppercase letter")
      .regex(/[0-9]/, "Must contain at least one number"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const step2Schema = z.object({
  specialization: z.string().min(1, "Please select a specialization"),
  experience: z
    .string()
    .transform((v) => parseInt(v, 10))
    .pipe(
      z
        .number()
        .min(0, "Minimum 0 years")
        .max(50, "Maximum 50 years")
    ),
  linkedin: z.string().url("Must be a valid URL"),
  bio: z
    .string()
    .min(50, "Bio must be at least 50 characters")
    .max(500, "Bio must not exceed 500 characters"),
});

type Step1Data = z.infer<typeof step1Schema>;
type Step2Data = z.infer<typeof step2Schema>;

type FormData = Step1Data & Step2Data & { agree: boolean };

export default function InstructorRegisterPage() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const step1 = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    mode: "onChange",
  });

  const step2 = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    mode: "onChange",
  });

  const [step1Data, setStep1Data] = useState<Step1Data | null>(null);
  const [agree, setAgree] = useState(false);

  function handleStep1Next(data: Step1Data) {
    setStep1Data(data);
    setStep(2);
  }

  function handleStep2Back() {
    setStep(1);
  }

  async function handleSubmitApplication(data: Step2Data) {
    if (!agree) return;
    if (!step1Data) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API}/auth/instructor/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...step1Data,
          specialization: data.specialization,
          experience: data.experience,
          linkedin: data.linkedin,
          bio: data.bio,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.message || "Application failed");
        setIsLoading(false);
        return;
      }

      setSubmitted(true);
      setIsLoading(false);
    } catch {
      setError("Connection error. Please try again.");
      setIsLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-50 via-white to-purple-50 px-4 py-12">
        <div className="w-full max-w-lg text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Application Submitted!</h2>
          <p className="mt-3 text-gray-600 leading-relaxed">
            Thank you for applying to become an instructor. Our team will review
            your application within <strong>48 hours</strong>.
          </p>
          <p className="mt-2 text-sm text-gray-500">
            You will receive an email notification once your application is approved.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/instructor/auth/login"
              className="rounded-lg bg-gradient-to-r from-violet-600 to-purple-700 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-700 hover:to-purple-800"
            >
              Go to Login
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-gray-300 px-6 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-violet-50 via-white to-purple-50 px-4 py-12">
      <div className="w-full max-w-lg">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-xl">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold text-gray-900">Become an Instructor</h1>
            <p className="mt-1 text-sm text-gray-500">
              Share your knowledge with the world
            </p>
          </div>

          {/* Progress bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                      s <= step
                        ? "bg-gradient-to-r from-violet-600 to-purple-700 text-white"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {s}
                  </div>
                  {s < 3 && (
                    <div
                      className={`mx-2 h-1 w-12 rounded sm:w-20 ${
                        s < step ? "bg-violet-600" : "bg-gray-200"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-gray-400">
              <span>Personal Info</span>
              <span>Professional</span>
              <span>Review</span>
            </div>
          </div>

          {/* Step 1 — Personal Info */}
          {step === 1 && (
            <form onSubmit={step1.handleSubmit(handleStep1Next)} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  {...step1.register("name")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
                {step1.formState.errors.name && (
                  <p className="text-xs text-red-500">{step1.formState.errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="instructor@example.com"
                  {...step1.register("email")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
                {step1.formState.errors.email && (
                  <p className="text-xs text-red-500">{step1.formState.errors.email.message}</p>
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
                    autoComplete="new-password"
                    placeholder="Min. 8 chars, uppercase + number"
                    {...step1.register("password")}
                    className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {step1.formState.errors.password && (
                  <p className="text-xs text-red-500">{step1.formState.errors.password.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    {...step1.register("confirmPassword")}
                    className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-10 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {step1.formState.errors.confirmPassword && (
                  <p className="text-xs text-red-500">{step1.formState.errors.confirmPassword.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-700 hover:to-purple-800"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          {/* Step 2 — Professional Info */}
          {step === 2 && (
            <form onSubmit={step2.handleSubmit(handleSubmitApplication)} className="space-y-5">
              <div className="space-y-1.5">
                <label htmlFor="specialization" className="block text-sm font-medium text-gray-700">
                  Expertise / Specialization
                </label>
                <select
                  id="specialization"
                  {...step2.register("specialization")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                >
                  <option value="">Select specialization</option>
                  {specializations.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                {step2.formState.errors.specialization && (
                  <p className="text-xs text-red-500">{step2.formState.errors.specialization.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="experience" className="block text-sm font-medium text-gray-700">
                  Years of Experience
                </label>
                <input
                  id="experience"
                  type="number"
                  min={0}
                  max={50}
                  placeholder="5"
                  {...step2.register("experience")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
                {step2.formState.errors.experience && (
                  <p className="text-xs text-red-500">{step2.formState.errors.experience.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="linkedin" className="block text-sm font-medium text-gray-700">
                  LinkedIn Profile URL
                </label>
                <input
                  id="linkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/yourprofile"
                  {...step2.register("linkedin")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20"
                />
                {step2.formState.errors.linkedin && (
                  <p className="text-xs text-red-500">{step2.formState.errors.linkedin.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                  Short Bio
                </label>
                <textarea
                  id="bio"
                  rows={4}
                  placeholder="Tell us about your teaching experience and expertise (50-500 characters)"
                  {...step2.register("bio")}
                  className="block w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 resize-none"
                />
                {step2.formState.errors.bio && (
                  <p className="text-xs text-red-500">{step2.formState.errors.bio.message}</p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleStep2Back}
                  className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={step2.handleSubmit(() => setStep(3))}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-700 hover:to-purple-800"
                >
                  Review Application
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* Step 3 — Review & Submit */}
          {step === 3 && step1Data && (
            <div className="space-y-5">
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 space-y-4">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Personal Info
                  </h3>
                  <div className="mt-2 space-y-1 text-sm text-gray-700">
                    <p><span className="font-medium">Name:</span> {step1Data.name}</p>
                    <p><span className="font-medium">Email:</span> {step1Data.email}</p>
                  </div>
                </div>
                <hr className="border-gray-200" />
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                    Professional Info
                  </h3>
                  <div className="mt-2 space-y-1 text-sm text-gray-700">
                    <p>
                      <span className="font-medium">Specialization:</span>{" "}
                      {step2.watch("specialization") || "-"}
                    </p>
                    <p>
                      <span className="font-medium">Experience:</span>{" "}
                      {step2.watch("experience") || 0} years
                    </p>
                    <p>
                      <span className="font-medium">LinkedIn:</span>{" "}
                      {step2.watch("linkedin") || "-"}
                    </p>
                    <p>
                      <span className="font-medium">Bio:</span>{" "}
                      {step2.watch("bio")?.slice(0, 100)}...
                    </p>
                  </div>
                </div>
              </div>

              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-violet-600 focus:ring-violet-500"
                />
                <span className="text-sm text-gray-600">
                  I agree to the{" "}
                  <button type="button" className="font-medium text-violet-600 hover:text-violet-700 underline">
                    Instructor Terms &amp; Conditions
                  </button>
                </span>
              </label>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={step2.handleSubmit(handleSubmitApplication)}
                  disabled={!agree || isLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-purple-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:from-violet-700 hover:to-purple-800 disabled:opacity-50"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Submitting...
                    </span>
                  ) : (
                    "Submit Application"
                  )}
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link href="/instructor/auth/login" className="font-medium text-violet-600 transition-colors hover:text-violet-700">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
