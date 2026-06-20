"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useTheme } from "@/components/ThemeProvider";
import { clearClientAuthStorage } from "@/lib/auth-logout";
import {
  Search,
  Sun,
  Moon,
  LogOut,
  User,
  Settings,
  LayoutDashboard,
  BookOpen,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { NotificationDropdown } from "@/components/notifications/NotificationDropdown";

export function DashboardNavbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSignOut = () => {
    clearClientAuthStorage();
    logout();
    fetch("/api/auth/logout", { method: "POST" })
      .then(() => { router.push("/"); router.refresh(); })
      .catch(() => { router.push("/"); router.refresh(); });
  };

  const initials = (user?.name?.[0] || user?.email?.[0] || "?").toUpperCase();

  const roleLabel =
    user?.role === "STUDENT" ? "Student" :
    user?.role === "INSTRUCTOR" ? "Instructor" :
    user?.role === "ADMIN" ? "Admin" : "User";

  const rolePrefix = user?.role?.toLowerCase() || "student";

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-border/50 bg-background/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="hidden flex-1 lg:block">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search courses, lessons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 rounded-xl border-border/50 bg-muted/50 pl-9 text-sm placeholder:text-muted-foreground/60 focus-visible:ring-primary/30"
          />
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-2 lg:flex-none">
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-xl text-muted-foreground"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {mounted && theme === "dark" ? (
            <Sun className="h-[1.2rem] w-[1.2rem]" />
          ) : (
            <Moon className="h-[1.2rem] w-[1.2rem]" />
          )}
        </Button>

        <NotificationDropdown />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 rounded-xl px-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.avatar || ""} alt={user?.name || "User"} />
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden text-left md:block">
                <p className="text-sm font-medium leading-tight">{user?.name || "User"}</p>
                <p className="text-xs text-muted-foreground leading-tight">{roleLabel}</p>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium">{user?.name || "User"}</p>
                <p className="text-xs font-normal text-muted-foreground">{user?.email || ""}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/${rolePrefix}/dashboard`} className="cursor-pointer">
                <LayoutDashboard className="mr-2 h-4 w-4" />
                Dashboard
              </Link>
            </DropdownMenuItem>
            {rolePrefix === "student" && (
              <DropdownMenuItem asChild>
                <Link href="/student/courses" className="cursor-pointer">
                  <BookOpen className="mr-2 h-4 w-4" />
                  My Courses
                </Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
              <Link href={`/${rolePrefix}/settings`} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
