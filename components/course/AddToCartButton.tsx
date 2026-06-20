"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useCartStore } from "@/store/cartStore";
import { ShoppingCart, Check, BookOpen } from "lucide-react";

interface AddToCartButtonProps {
  courseId: string;
  title: string;
  price: number;
  thumbnail: string | null;
  instructorName: string | null;
  slug: string;
  isEnrolled?: boolean;
  firstLessonId?: string | null;
}

export function AddToCartButton({
  courseId,
  title,
  price,
  thumbnail,
  instructorName,
  slug,
  isEnrolled,
  firstLessonId,
}: AddToCartButtonProps) {
  const { items, addItem, removeItem } = useCartStore();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = items.some((i) => i.courseId === courseId);

  const handleClick = useCallback(() => {
    if (inCart) {
      removeItem(courseId);
      return;
    }
    addItem({ courseId, title, price, thumbnail, instructorName, slug });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  }, [courseId, title, price, thumbnail, instructorName, slug, inCart, addItem, removeItem]);

  if (isEnrolled) {
    return (
      <Link
        href={firstLessonId ? `/learn/${courseId}/${firstLessonId}` : `/courses/${slug}`}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 font-medium text-white transition hover:bg-green-700"
      >
        <BookOpen className="h-5 w-5" /> Go to Course
      </Link>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`w-full rounded-lg py-3 font-medium transition flex items-center justify-center gap-2 ${
        inCart
          ? "bg-green-600 text-white hover:bg-green-700"
          : "bg-primary text-primary-foreground hover:bg-primary/90"
      }`}
    >
      {justAdded ? (
        <><Check className="h-5 w-5" /> Added!</>
      ) : inCart ? (
        <><ShoppingCart className="h-5 w-5" /> Remove from Cart</>
      ) : (
        <><ShoppingCart className="h-5 w-5" /> Add to Cart</>
      )}
    </button>
  );
}
