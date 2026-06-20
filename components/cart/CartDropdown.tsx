"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, X, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { formatPrice } from "@/lib/utils";

export function CartDropdown() {
  const { items, removeItem, totalItems, totalPrice } = useCartStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const count = totalItems();

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative rounded-xl p-2 text-muted-foreground transition hover:bg-accent/50 hover:text-foreground"
      >
        <ShoppingCart className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border bg-popover shadow-xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold">Cart ({count})</h3>
            <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          </div>

          {count === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-8 text-sm text-muted-foreground">
              <ShoppingCart className="h-8 w-8" />
              <p>Your cart is empty</p>
            </div>
          ) : (
            <>
              <div className="max-h-72 space-y-1 overflow-y-auto p-2">
                {items.map((item) => (
                  <div
                    key={item.courseId}
                    className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-accent/50"
                  >
                    <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {item.thumbnail ? (
                        <Image src={item.thumbnail} alt={item.title} fill className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No img</div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/courses/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="line-clamp-1 text-sm font-medium hover:text-primary"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-muted-foreground">{item.instructorName}</p>
                      <p className="mt-0.5 text-sm font-semibold">{item.price === 0 ? "Free" : formatPrice(item.price)}</p>
                    </div>
                    <button
                      onClick={() => removeItem(item.courseId)}
                      className="mt-1 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-border p-4">
                <div className="mb-3 flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total:</span>
                  <span className="font-bold">{formatPrice(totalPrice())}</span>
                </div>
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="flex w-full items-center justify-center rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                  View Cart & Checkout
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
