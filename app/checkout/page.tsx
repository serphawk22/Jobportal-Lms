"use client";

export const dynamic = "force-dynamic";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import { Loader2, CreditCard, CheckCircle, ArrowLeft, ShoppingCart } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart, removeItem } = useCartStore();
  const { data: session } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const checkedRef = useRef(false);

  useEffect(() => {
    if (checkedRef.current) return;
    if (!session?.user) {
      setChecking(false);
      checkedRef.current = true;
      return;
    }
    async function checkEnrollments() {
      for (const item of items) {
        try {
          const res = await fetch(`/api/enrollments?courseId=${item.courseId}`);
          const data = await res.json();
          if (data.enrolled) {
            removeItem(item.courseId);
          }
        } catch {}
      }
      setChecking(false);
      checkedRef.current = true;
    }
    checkEnrollments();
  }, [session, items, removeItem]);

  if (checking) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
        <p className="mt-4 text-muted-foreground">Checking your enrollments...</p>
      </div>
    );
  }

  if (items.length === 0 && !done) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-6 text-2xl font-bold">Nothing to check out</h1>
        <p className="mt-2 text-muted-foreground">Your cart is empty.</p>
        <Link
          href="/courses"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Browse Courses
        </Link>
      </div>
    );
  }

  const handlePlaceOrder = async () => {
    setLoading(true);
    setError(null);

    const freeItems = items.filter((i) => i.price === 0);
    const paidItems = items.filter((i) => i.price > 0);

    if (paidItems.length > 0) {
      setError("Payment integration is not set up yet. Please remove paid courses to continue.");
      setLoading(false);
      return;
    }

    try {
      for (const item of freeItems) {
        const res = await fetch("/api/enrollments", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId: item.courseId }),
        });

        if (!res.ok) {
          const data = await res.json();
          if (res.status === 409) continue;
          setError(data.error || `Failed to enroll in ${item.title}`);
          setLoading(false);
          return;
        }
      }

      clearCart();
      setDone(true);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
        <h1 className="mt-6 text-2xl font-bold">Enrolled Successfully!</h1>
        <p className="mt-2 text-muted-foreground">You are now enrolled in all free courses from your cart.</p>
        <Link
          href="/student/my-courses"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition"
        >
          Go to My Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-semibold">Order Items</h2>
          {items.map((item) => (
            <div key={item.courseId} className="flex items-start gap-4 rounded-xl border bg-card p-4">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.thumbnail ? (
                  <Image src={item.thumbnail} alt={item.title} fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No Image</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/courses/${item.slug}`} className="font-semibold hover:text-primary line-clamp-1">
                  {item.title}
                </Link>
                <p className="text-sm text-muted-foreground">{item.instructorName}</p>
              </div>
              <p className="shrink-0 font-bold">{item.price === 0 ? "Free" : formatPrice(item.price)}</p>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border bg-card p-6">
            <h3 className="text-lg font-bold">Summary</h3>
            <div className="mt-4 border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Courses</span>
                <span>{items.length}</span>
              </div>
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatPrice(totalPrice())}</span>
              </div>
            </div>

            {error && <p className="mt-3 text-sm text-red-500">{error}</p>}

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-medium text-primary-foreground hover:bg-primary/90 transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <><CreditCard className="h-5 w-5" /> Place Order</>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
