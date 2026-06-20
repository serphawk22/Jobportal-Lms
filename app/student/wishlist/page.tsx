import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { getSession } from "@/lib/session";
import { db } from "@/lib/db";
import { DashboardLayout } from "@/components/shared/DashboardLayout";
import {
  Heart,
  BookOpen,
  Clock,
  ArrowRight,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";
import { formatPrice } from "@/lib/utils";
import { DeleteWishlistButton } from "./DeleteWishlistButton";

export default async function WishlistPage() {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  const role = String(session.user.role || "").toUpperCase();
  if (role !== "STUDENT" && role !== "ADMIN") redirect("/login");

  const userId = session.user.id as string;

  const wishlist = await db.enrollment.findMany({
    where: { userId, source: "WISHLIST" },
    include: {
      course: {
        include: {
          instructor: { select: { id: true, name: true, avatar: true } },
          category: { select: { id: true, name: true, slug: true } },
          _count: { select: { enrollments: true, reviews: true, sections: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const content = (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary/10 p-2.5">
          <Heart className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Wishlist</h1>
          <p className="text-sm text-muted-foreground">
            {wishlist.length > 0
              ? `${wishlist.length} course${wishlist.length > 1 ? "s" : ""} saved for later`
              : "Courses you've saved for later"}
          </p>
        </div>
      </div>

      {wishlist.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-16 text-center">
            <div className="mb-4 rounded-2xl bg-muted/50 p-4">
              <Heart className="h-10 w-10 text-muted-foreground/60" />
            </div>
            <h2 className="mb-1 text-xl font-semibold">Your wishlist is empty</h2>
            <p className="mb-6 max-w-sm text-sm text-muted-foreground">
              Start exploring courses and save the ones you&apos;re interested in to your wishlist
            </p>
            <Button asChild variant="gradient">
              <Link href="/courses">
                Browse Courses
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wishlist.map((item) => {
            const c = item.course;
            const hours = Math.floor(
              (c._count.sections * 1800) / 3600,
            );
            return (
              <Card key={item.id} className="group overflow-hidden border-white/5 bg-[#0F172A] transition hover:border-primary/30">
                <Link href={`/courses/${c.slug}`} className="block">
                  <div className="relative aspect-video overflow-hidden bg-[#020617]">
                    {c.thumbnail ? (
                      <Image
                        src={c.thumbnail}
                        alt={c.title}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 via-purple-500/10 to-orange-500/10">
                        <BookOpen className="h-12 w-12 text-white/20" />
                      </div>
                    )}
                    <div className="absolute left-3 top-3">
                      <Badge variant="default" className="bg-black/60 text-white backdrop-blur-md">
                        {c.category.name}
                      </Badge>
                    </div>
                  </div>
                </Link>
                <CardContent className="p-4">
                  <Link href={`/courses/${c.slug}`}>
                    <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-white transition-colors group-hover:text-primary sm:text-base">
                      {c.title}
                    </h3>
                  </Link>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-primary to-purple-500 text-[8px] font-bold text-white">
                      {c.instructor.name?.[0] || "?"}
                    </div>
                    <span className="text-xs text-white/50">{c.instructor.name ?? "Anonymous"}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-white/40">
                    <span className="flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" />
                      {c._count.sections}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {hours}h
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {c._count.enrollments.toLocaleString()}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3">
                    <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-base font-bold text-transparent">
                      {c.price === 0 ? "Free" : formatPrice(c.price)}
                    </span>
                    <DeleteWishlistButton courseId={c.id} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );

  return <DashboardLayout role="STUDENT">{content}</DashboardLayout>;
}
