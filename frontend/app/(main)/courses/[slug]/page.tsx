"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useCourse, useEnrollments, useReviews, useCreateReview, useMarkProgress } from "@/hooks/useAuth";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { useCreateOrder } from "@/hooks/useAuth";
import { formatPrice, formatDuration } from "@/lib/utils";
import { Star, Clock, User, PlayCircle, CheckCircle, ChevronDown, ChevronRight, ShoppingCart, Loader2 } from "lucide-react";

export default function CourseDetailPage() {
  const params = useParams();
  const slug = params.slug as string;
  const { data: course, isLoading } = useCourse(slug);
  const { user } = useAuthStore();
  const { data: enrollments } = useEnrollments();
  const { data: reviewsData } = useReviews(course?.id || "");
  const createReview = useCreateReview();
  const createOrder = useCreateOrder();
  const markProgress = useMarkProgress();
  const addItem = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Course not found</h1>
        <Link href="/courses" className="mt-4 inline-block text-primary hover:underline">Back to courses</Link>
      </div>
    );
  }

  const isEnrolled = enrollments?.some((e: any) => e.courseId === course.id);
  const isInCart = cartItems.some((i) => i.courseId === course.id);
  const avgRating = course.reviews?.length
    ? (course.reviews.reduce((a: number, r: any) => a + r.rating, 0) / course.reviews.length).toFixed(1)
    : "0.0";
  const totalDuration = course.sections?.reduce((acc: number, s: any) =>
    acc + (s.lessons?.reduce((a: number, l: any) => a + (l.duration || 0), 0) || 0), 0) || 0;
  const totalLessons = course.sections?.reduce((acc: number, s: any) =>
    acc + (s.lessons?.length || 0), 0) || 0;

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleEnroll = async () => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }
    if (course.isFree) {
      setCheckoutLoading(true);
      try {
        await createOrder.mutateAsync([course.id]);
        window.location.reload();
      } finally {
        setCheckoutLoading(false);
      }
    }
  };

  const handleBuy = async () => {
    if (!user) {
      window.location.href = "/auth/login";
      return;
    }
    setCheckoutLoading(true);
    try {
      const res = await createOrder.mutateAsync([course.id]);
      const data = res.data;
      if (data.url) {
        window.location.href = data.url;
      }
    } finally {
      setCheckoutLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    await createReview.mutateAsync({ courseId: course.id, rating, comment });
    setComment("");
    setRating(5);
  };

  return (
    <div>
      {/* Course Header */}
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-background border-b">
        <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
          <div className="grid gap-8 md:grid-cols-3">
            <div className="md:col-span-2">
              <p className="text-sm text-muted-foreground uppercase tracking-wide">{course.category?.name || "General"}</p>
              <h1 className="mt-2 text-3xl font-bold md:text-4xl">{course.title}</h1>
              <p className="mt-4 text-muted-foreground">{course.description}</p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
                {avgRating !== "0.0" && (
                  <span className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> {avgRating}
                    <span className="text-muted-foreground">({course.reviews?.length || 0})</span>
                  </span>
                )}
                <span className="flex items-center gap-1"><User className="h-4 w-4" /> {course.instructor?.name || "Instructor"}</span>
                <span className="flex items-center gap-1"><PlayCircle className="h-4 w-4" /> {totalLessons} lessons</span>
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatDuration(totalDuration)}</span>
              </div>
            </div>
            <div className="md:col-span-1">
              <div className="rounded-xl border bg-card p-6 shadow-lg">
                <div className="aspect-video rounded-lg bg-muted mb-4">
                  {course.thumbnail && (
                    <img src={course.thumbnail} alt={course.title} className="h-full w-full rounded-lg object-cover" />
                  )}
                </div>
                <p className="text-3xl font-bold">
                  {course.isFree ? "Free" : formatPrice(course.price)}
                </p>
                {isEnrolled ? (
                  <Link
                    href={`/learn/${course.id}/${course.sections?.[0]?.lessons?.[0]?.id || ""}`}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90"
                  >
                    <PlayCircle className="h-5 w-5" /> Start Learning
                  </Link>
                ) : course.isFree ? (
                  <button
                    onClick={handleEnroll}
                    disabled={checkoutLoading}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {checkoutLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <PlayCircle className="h-5 w-5" />}
                    Enroll for Free
                  </button>
                ) : isInCart ? (
                  <Link
                    href="/cart"
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-secondary py-3 font-semibold hover:bg-secondary/80"
                  >
                    View Cart
                  </Link>
                ) : (
                  <button
                    onClick={handleBuy}
                    disabled={checkoutLoading}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {checkoutLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ShoppingCart className="h-5 w-5" />}
                    Enroll Now
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-2 space-y-8">
            {/* Curriculum */}
            <section>
              <h2 className="text-xl font-bold">Course Curriculum</h2>
              <p className="text-sm text-muted-foreground">{course.sections?.length || 0} sections &bull; {totalLessons} lessons &bull; {formatDuration(totalDuration)} total</p>
              <div className="mt-4 space-y-2">
                {(course.sections || []).map((section: any) => (
                  <div key={section.id} className="rounded-lg border">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="flex w-full items-center justify-between p-4 hover:bg-accent/50"
                    >
                      <div className="flex items-center gap-3">
                        {expandedSections.has(section.id) ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                        <div className="text-left">
                          <p className="font-medium">{section.title}</p>
                          <p className="text-xs text-muted-foreground">{section.lessons?.length || 0} lessons</p>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {formatDuration(section.lessons?.reduce((a: number, l: any) => a + (l.duration || 0), 0) || 0)}
                      </span>
                    </button>
                    {expandedSections.has(section.id) && (
                      <div className="border-t">
                        {(section.lessons || []).map((lesson: any, idx: number) => (
                          <div key={lesson.id} className="flex items-center justify-between px-4 py-3 pl-14 text-sm hover:bg-accent/30">
                            <div className="flex items-center gap-3">
                              <PlayCircle className="h-4 w-4 text-muted-foreground" />
                              <span>{idx + 1}. {lesson.title}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{formatDuration(lesson.duration)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Reviews */}
            <section>
              <h2 className="text-xl font-bold">Student Reviews</h2>
              <div className="mt-4 space-y-4">
                {(reviewsData || []).length === 0 ? (
                  <p className="text-muted-foreground">No reviews yet.</p>
                ) : (
                  (reviewsData || []).slice(0, 5).map((review: any) => (
                    <div key={review.id} className="rounded-lg border p-4">
                      <div className="flex items-center justify-between">
                        <p className="font-medium">{review.user?.name || "Anonymous"}</p>
                        <div className="flex">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`h-4 w-4 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                          ))}
                        </div>
                      </div>
                      {review.comment && <p className="mt-2 text-sm text-muted-foreground">{review.comment}</p>}
                    </div>
                  ))
                )}
              </div>
              {isEnrolled && (
                <div className="mt-6 rounded-lg border p-4">
                  <h3 className="font-medium mb-3">Write a Review</h3>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button key={i} onClick={() => setRating(i + 1)}>
                        <Star className={`h-5 w-5 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-muted"}`} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full rounded-lg border bg-background p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={3}
                  />
                  <button
                    onClick={handleSubmitReview}
                    disabled={createReview.isPending}
                    className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {createReview.isPending ? "Submitting..." : "Submit Review"}
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="rounded-lg border p-4">
              <h3 className="font-semibold">Instructor</h3>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
                  {course.instructor?.name?.[0] || "I"}
                </div>
                <div>
                  <p className="font-medium">{course.instructor?.name || "Instructor"}</p>
                  <p className="text-xs text-muted-foreground">{course.instructor?.email || ""}</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border p-4">
              <h3 className="font-semibold mb-3">This course includes:</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><PlayCircle className="h-4 w-4" /> {totalLessons} on-demand videos</li>
                <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4" /> Full lifetime access</li>
                <li className="flex items-center gap-2"><Star className="h-4 w-4" /> Certificate of completion</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
