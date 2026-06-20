"use client";

import { useTheme } from "@/components/ThemeProvider";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Palette, Sun, Moon, Monitor, Check } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const themes = [
  {
    id: "light" as const,
    label: "Light Mode",
    description: "Bright and clean interface for daytime use",
    icon: Sun,
    preview: "bg-white border-gray-200",
  },
  {
    id: "dark" as const,
    label: "Dark Mode",
    description: "Easy on the eyes for nighttime use",
    icon: Moon,
    preview: "bg-[#0B1120] border-gray-700",
  },
  {
    id: "system" as const,
    label: "System Mode",
    description: "Follows your device's theme preference",
    icon: Monitor,
    preview: "bg-gradient-to-r from-white to-[#0B1120] border-gray-300",
  },
];

export function AppearanceSection() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Palette className="h-5 w-5 text-primary" />
          Appearance
        </CardTitle>
        <CardDescription>
          Customize the look and feel of your instructor dashboard
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-3">
          {themes.map(({ id, label, description, icon: Icon, preview }) => {
            const isActive = theme === id;
            return (
              <motion.button
                key={id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setTheme(id)}
                className={cn(
                  "relative rounded-2xl border-2 p-5 text-left transition-all duration-200",
                  isActive
                    ? "border-primary shadow-lg shadow-primary/10"
                    : "border-border hover:border-muted-foreground/30"
                )}
              >
                {isActive && (
                  <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-primary">
                    <Check className="h-3.5 w-3.5 text-primary-foreground" />
                  </div>
                )}
                <div
                  className={cn(
                    "mb-4 h-24 rounded-xl border-2 flex items-center justify-center transition-colors",
                    preview
                  )}
                >
                  <Icon
                    className={cn(
                      "h-8 w-8",
                      id === "dark" ? "text-white" : "text-foreground"
                    )}
                  />
                </div>
                <p className="text-sm font-medium">{label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {description}
                </p>
              </motion.button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
