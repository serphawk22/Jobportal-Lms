"use client";

import { cn } from "@/lib/utils";
import {
  User,
  Shield,
  Bell,
  Palette,
  CreditCard,
  Lock,
  Link2,
  BookOpen,
} from "lucide-react";

export type SettingsTab =
  | "profile"
  | "account"
  | "security"
  | "notifications"
  | "preferences"
  | "appearance"
  | "billing"
  | "privacy"
  | "connected";

interface NavItem {
  id: SettingsTab;
  label: string;
  icon: React.ElementType;
}

const navItems: NavItem[] = [
  { id: "profile", label: "Profile", icon: User },
  { id: "account", label: "Account", icon: BookOpen },
  { id: "security", label: "Security", icon: Lock },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "preferences", label: "Learning Preferences", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "billing", label: "Billing & Purchases", icon: CreditCard },
  { id: "privacy", label: "Privacy", icon: Lock },
  { id: "connected", label: "Connected Accounts", icon: Link2 },
];

interface SettingsSidebarProps {
  activeTab: SettingsTab;
  onTabChange: (tab: SettingsTab) => void;
  className?: string;
}

export function SettingsSidebar({ activeTab, onTabChange, className }: SettingsSidebarProps) {
  return (
    <nav className={cn("space-y-1", className)}>
      {navItems.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          onClick={() => onTabChange(id)}
          className={cn(
            "flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200",
            activeTab === id
              ? "bg-primary/10 text-primary shadow-sm"
              : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
          )}
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span className="truncate text-left">{label}</span>
          {activeTab === id && (
            <div className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          )}
        </button>
      ))}
    </nav>
  );
}
