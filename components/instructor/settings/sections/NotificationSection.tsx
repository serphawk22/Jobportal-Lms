"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Bell,
  Mail,
  Users,
  Star,
  ShoppingCart,
  Megaphone,
  Radio,
  RefreshCw,
  Loader2,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import type { NotificationSettings } from "../types";

export function NotificationSection() {
  const [settings, setSettings] = useState<NotificationSettings>({
    newEnrollments: true,
    courseReviews: true,
    coursePurchases: true,
    announcements: true,
    marketingEmails: false,
    platformUpdates: true,
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/instructor/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.notifications) setSettings(data.notifications);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = (key: keyof NotificationSettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/instructor/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notifications: settings }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Notification preferences saved");
    } catch {
      toast.error("Failed to save notification preferences");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </CardContent>
      </Card>
    );
  }

  const items: {
    key: keyof NotificationSettings;
    label: string;
    description: string;
    icon: React.ElementType;
  }[] = [
    {
      key: "newEnrollments",
      label: "New Student Enrollments",
      description: "Get notified when a student enrolls in your course",
      icon: Users,
    },
    {
      key: "courseReviews",
      label: "Course Reviews",
      description: "Receive notifications when students leave reviews",
      icon: Star,
    },
    {
      key: "coursePurchases",
      label: "Course Purchases",
      description: "Get notified about new course purchases and revenue",
      icon: ShoppingCart,
    },
    {
      key: "announcements",
      label: "Instructor Announcements",
      description: "Send and receive announcements to your students",
      icon: Megaphone,
    },
    {
      key: "marketingEmails",
      label: "Marketing Emails",
      description: "Receive promotional tips and platform marketing emails",
      icon: Mail,
    },
    {
      key: "platformUpdates",
      label: "Platform Updates",
      description: "Stay informed about new features and platform changes",
      icon: Radio,
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Bell className="h-5 w-5 text-primary" />
            Notification Settings
          </CardTitle>
          <CardDescription>
            Choose what notifications you receive as an instructor
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={handleSave} disabled={saving}>
          <RefreshCw
            className={`mr-2 h-4 w-4 ${saving ? "animate-spin" : ""}`}
          />
          {saving ? "Saving..." : "Save Preferences"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.map((item, idx) => {
          const Icon = item.icon;
          const isChecked = settings[item.key];
          return (
            <motion.div
              key={item.key}
              layout
              className="flex items-center justify-between rounded-xl border p-4 transition-colors hover:bg-accent/30"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-lg bg-primary/10 p-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
              <Switch
                checked={isChecked}
                onCheckedChange={() => toggle(item.key)}
              />
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
