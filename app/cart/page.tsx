"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Trash2, ShoppingCart, ArrowLeft, LogIn } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, removeItem, clearCart, totalPrice } = useCartStore();
  const { data: session, status } = useSession();
  const router = useRouter();

  const handleCheckout = () => {
    if (status !== "authenticated") {
      router.push(`/auth/login?callbackUrl=/cart`);
      return;
    }
    router.push("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-md text-center">
          <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
          <h1 className="mt-6 text-2xl font-bold">Your cart is empty</h1>
          <p className="mt-2 text-muted-foreground">Browse courses and add them to your cart to get started.</p>
          <Link
            href="/courses"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground hover:bg-primary/90 transition"
          >
            <ArrowLeft className="h-4 w-4" /> Browse Courses
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold">Shopping Cart ({items.length} {items.length === 1 ? "course" : "courses"})</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-3">
          {items.map((item) => (
            <div
              key={item.courseId}
              className="flex items-start gap-4 rounded-xl border bg-card p-4"
            >
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item.thumbnail ? (
                  <Image src={item.thumbnail} alt={item.title} fill className="object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No Image</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/courses/${item.slug}`}
                  className="text-base font-semibold hover:text-primary line-clamp-1"
                >
                  {item.title}
                </Link>
                <p className="mt-0.5 text-sm text-muted-foreground">{item.instructorName}</p>
                <p className="mt-2 text-lg font-bold">{item.price === 0 ? "Free" : formatPrice(item.price)}</p>
              </div>
              <button
                onClick={() => removeItem(item.courseId)}
                className="mt-1 shrink-0 text-muted-foreground hover:text-destructive transition"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-xl border bg-card p-6">
            <h3 className="text-lg font-bold">Order Summary</h3>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Courses ({items.length})</span>
                <span>{formatPrice(totalPrice())}</span>
              </div>
            </div>
            <div className="mt-4 border-t pt-4">
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>{formatPrice(totalPrice())}</span>
              </div>
            </div>
            <button
              onClick={handleCheckout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 font-medium text-primary-foreground hover:bg-primary/90 transition"
            >
              {status !== "authenticated" ? (
                <><LogIn className="h-4 w-4" /> Login to Checkout</>
              ) : (
                "Proceed to Checkout"
              )}
            </button>
            <button
              onClick={clearCart}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-border py-3 text-sm font-medium text-muted-foreground hover:bg-accent/50 transition"
            >
              <Trash2 className="h-4 w-4" /> Clear Cart
            </button>
            <Link
              href="/courses"
              className="mt-3 flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-primary transition"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
