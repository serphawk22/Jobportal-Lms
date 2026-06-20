"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Award,
  TrendingUp,
  Download,
  Trash2,
  AlertTriangle,
  Globe,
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
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import type { PrivacySettings } from "../types";

export function PrivacySection() {
  const [settings, setSettings] = useState<PrivacySettings>({
    publicProfile: true,
    displayRevenue: false,
    displayStudentCount: true,
    showSocialLinks: true,
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/instructor/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.privacy) setSettings(data.privacy);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggle = (key: keyof PrivacySettings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/instructor/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ privacy: settings }),
      });
      if (!res.ok) throw new Error("Failed to save");
      toast.success("Privacy settings saved");
    } catch {
      toast.error("Failed to save privacy settings");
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
    key: keyof PrivacySettings;
    label: string;
    description: string;
    icon: React.ElementType;
    onIcon: React.ElementType;
    offIcon: React.ElementType;
  }[] = [
    {
      key: "publicProfile",
      label: "Public Instructor Profile",
      description: "Allow students and visitors to view your instructor profile",
      icon: Globe,
      onIcon: Eye,
      offIcon: EyeOff,
    },
    {
      key: "displayRevenue",
      label: "Display Revenue Publicly",
      description: "Show your total earnings on your public instructor profile",
      icon: TrendingUp,
      onIcon: Eye,
      offIcon: EyeOff,
    },
    {
      key: "displayStudentCount",
      label: "Display Student Count",
      description: "Show your total number of students on your profile",
      icon: Award,
      onIcon: Eye,
      offIcon: EyeOff,
    },
    {
      key: "showSocialLinks",
      label: "Show Social Links",
      description: "Display your connected social media links on your profile",
      icon: Globe,
      onIcon: Eye,
      offIcon: EyeOff,
    },
  ];

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Eye className="h-5 w-5 text-primary" />
            Privacy Settings
          </CardTitle>
          <CardDescription>
            Control your profile visibility and data preferences
          </CardDescription>
        </div>
        <Button variant="outline" size="sm" onClick={handleSave} disabled={saving}>
          {saving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          {saving ? "Saving..." : "Save"}
        </Button>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          {items.map((item) => {
            const Icon = item.icon;
            const isChecked = settings[item.key];
            return (
              <motion.div
                key={item.key}
                layout
                className="flex items-center justify-between rounded-xl border p-4"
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
        </div>

        <Separator />

        {/* Danger Zone */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-destructive flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Danger Zone
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              variant="outline"
              size="lg"
              className="h-auto gap-3 py-4"
              onClick={() => toast.success("Data export started")}
            >
              <Download className="h-5 w-5 shrink-0" />
              <div className="text-left">
                <p className="text-sm font-medium">Export My Data</p>
                <p className="text-xs text-muted-foreground">
                  Download a copy of your courses and data
                </p>
              </div>
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="h-auto gap-3 border-destructive/30 py-4 text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => toast.error("This action is irreversible. Contact support.")}
            >
              <Trash2 className="h-5 w-5 shrink-0" />
              <div className="text-left">
                <p className="text-sm font-medium">Delete Account</p>
                <p className="text-xs text-muted-foreground">
                  Permanently delete your instructor account
                </p>
              </div>
            </Button>
          </div>
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <div>
                <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                  Irreversible Action Warning
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Deleting your account is permanent. All courses, student data,
                  earnings, and content will be permanently removed. This action
                  cannot be undone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
