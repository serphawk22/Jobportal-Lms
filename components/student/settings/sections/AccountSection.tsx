"use client";

import {
  BookOpen,
  Calendar,
  CreditCard,
  ArrowUpRight,
  Copy,
  Check,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/authStore";
import { useState } from "react";

export function AccountSection() {
  const { user } = useAuthStore();
  const [copied, setCopied] = useState(false);

  const studentId = user?.id || "STU-XXXXXXXX";
  const registrationDate = new Date().toLocaleDateString("en-US", {
    year: "numeric", month: "long", day: "numeric",
  });
  const plan = "Free Plan";

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <BookOpen className="h-5 w-5 text-primary" />
          Account Settings
        </CardTitle>
        <CardDescription>Your account details and subscription information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">Student ID</p>
            <div className="flex items-center gap-2">
              <code className="rounded-lg bg-muted px-3 py-1.5 text-sm font-mono">{studentId}</code>
              <button
                onClick={() => copyToClipboard(studentId)}
                className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              <Calendar className="mr-1 inline h-3 w-3" />
              Registration Date
            </p>
            <p className="rounded-lg bg-muted px-3 py-1.5 text-sm">{registrationDate}</p>
          </div>
        </div>

        <Separator />

        <div className="flex items-center justify-between rounded-2xl border bg-card p-5">
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Current Plan</p>
            <p className="text-lg font-bold">{plan}</p>
            <p className="text-xs text-muted-foreground">Free access to basic courses</p>
          </div>
          <Button variant="gradient" size="sm" className="shrink-0">
            Upgrade Plan
            <ArrowUpRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
