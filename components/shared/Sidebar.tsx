"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import {
  LayoutDashboard,
  BookOpen,
  Compass,
  Award,
  Heart,
  MessageSquare,
  Settings,
  ChevronLeft,
  Menu,
  LogOut,
  GraduationCap,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { clearClientAuthStorage } from "@/lib/auth-logout";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
}

const studentLinks = [
  { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/student/courses", label: "My Courses", icon: BookOpen },
  { href: "/courses", label: "Explore Courses", icon: Compass },
  { href: "/student/certificates", label: "Certificates", icon: Award },
  { href: "/student/wishlist", label: "Wishlist", icon: Heart },
  { href: "/student/settings", label: "Settings", icon: Settings },
];

const instructorLinks = [
  { href: "/instructor/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/instructor/courses", label: "My Courses", icon: BookOpen },
  { href: "/instructor/courses/new", label: "Create Course", icon: Compass },
  { href: "/instructor/analytics", label: "Analytics", icon: Award },
  { href: "/instructor/earnings", label: "Earnings", icon: Heart },
  { href: "/instructor/profile", label: "Profile", icon: Settings },
];

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: BookOpen },
  { href: "/admin/courses", label: "Courses", icon: Compass },
  { href: "/admin/analytics", label: "Analytics", icon: Award },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function SidebarContent({
  collapsed,
  role,
  onClose,
  onSignOut,
}: {
  collapsed: boolean;
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT";
  onClose?: () => void;
  onSignOut: () => void;
}) {
  const pathname = usePathname();

  const links =
    role === "STUDENT" ? studentLinks :
    role === "ADMIN" ? adminLinks :
    instructorLinks;

  return (
    <div className="flex h-full flex-col">
      <div className={cn(
        "flex items-center border-b border-border/50 px-4",
        collapsed ? "h-16 justify-center" : "h-16 gap-3"
      )}>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <GraduationCap className="h-4 w-4 text-primary-foreground" />
        </div>
        {!collapsed && (
          <span className="text-lg font-bold tracking-tight">LMS</span>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3 scrollbar-hide">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={cn(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                collapsed && "justify-center",
                isActive
                  ? "bg-primary/10 text-primary shadow-sm"
                  : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 shrink-0 transition-all duration-200",
                  isActive && "scale-110"
                )}
              />
              {!collapsed && (
                <span className="truncate">{link.label}</span>
              )}
              {isActive && !collapsed && (
                <div className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/50 p-3">
        <button
          onClick={onSignOut}
          className={cn(
            "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-destructive/10 hover:text-destructive",
            collapsed && "justify-center"
          )}
        >
          <LogOut className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [showSignOutConfirm, setShowSignOutConfirm] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!mounted) return null;

  const handleSignOut = () => {
    setShowSignOutConfirm(false);
    clearClientAuthStorage();
    logout();
    fetch("/api/auth/logout", { method: "POST" })
      .then(() => { router.push("/"); router.refresh(); })
      .catch(() => { router.push("/"); router.refresh(); });
  };

  return (
    <>
      <aside
        className={cn(
          "fixed left-0 top-16 z-30 hidden h-[calc(100vh-4rem)] flex-col border-r border-border/50 bg-card transition-all duration-300 lg:flex",
          collapsed ? "w-16" : "w-64"
        )}
      >
        <SidebarContent
          collapsed={collapsed}
          role={role}
          onSignOut={() => setShowSignOutConfirm(true)}
        />
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border bg-background shadow-sm transition hover:bg-accent"
        >
          <ChevronLeft className={cn("h-3 w-3 transition", collapsed && "rotate-180")} />
        </button>
      </aside>

      <div className="fixed left-4 top-4 z-50 lg:hidden">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-xl">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <SidebarContent
              collapsed={false}
              role={role}
              onClose={() => setMobileOpen(false)}
              onSignOut={() => {
                setMobileOpen(false);
                setShowSignOutConfirm(true);
              }}
            />
          </SheetContent>
        </Sheet>
      </div>

      <Modal isOpen={showSignOutConfirm} onClose={() => setShowSignOutConfirm(false)} title="Sign Out">
        <p className="text-sm text-muted-foreground">
          Are you sure you want to sign out?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={() => setShowSignOutConfirm(false)}
            className="rounded-lg border px-4 py-2 text-sm font-medium transition hover:bg-accent"
          >
            Cancel
          </button>
          <button
            onClick={handleSignOut}
            className="rounded-lg bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground transition hover:bg-destructive/90"
          >
            Sign Out
          </button>
        </div>
      </Modal>
    </>
  );
}
