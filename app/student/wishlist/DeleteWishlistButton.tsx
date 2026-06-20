"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DeleteWishlistButtonProps {
  courseId: string;
}

export function DeleteWishlistButton({ courseId }: DeleteWishlistButtonProps) {
  const router = useRouter();

  const handleRemove = async () => {
    const res = await fetch(`/api/wishlist?courseId=${courseId}`, {
      method: "DELETE",
    });
    if (res.ok) {
      router.refresh();
    }
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleRemove}
      className="h-8 w-8 text-white/40 hover:text-rose-400 hover:bg-rose-500/10"
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
