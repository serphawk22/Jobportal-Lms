"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  BookOpen,
  Calendar,
  Copy,
  Check,
  Shield,
  ShieldCheck,
  Download,
  ArrowUpRight,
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
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/Badge";

export function AccountSection() {
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [account, setAccount] = useState({
    id: "",
    createdAt: "",
    verified: false,
    active: true,
  });

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/user/profile");
        if (res.ok) {
          const data = await res.json();
          setAccount({
            id: data.user?.id || "",
            createdAt: data.user?.createdAt
              ? new Date(data.user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
              : new Date().toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }),
            verified: data.user?.verified || false,
            active: data.user?.active !== false,
          });
        }
      } catch {
        // use defaults
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <BookOpen className="h-5 w-5 text-primary" />
          Account Settings
        </CardTitle>
        <CardDescription>
          Your instructor account details and verification status
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Instructor ID
            </p>
            <div className="flex items-center gap-2">
              <code className="rounded-lg bg-muted px-3 py-1.5 text-sm font-mono">
                {account.id || "—"}
              </code>
              <button
                onClick={() => copyToClipboard(account.id)}
                className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              <Calendar className="mr-1 inline h-3 w-3" />
              Registration Date
            </p>
            <p className="rounded-lg bg-muted px-3 py-1.5 text-sm">
              {account.createdAt}
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              <Shield className="mr-1 inline h-3 w-3" />
              Verification Status
            </p>
            <Badge
              variant={account.verified ? "success" : "warning"}
              className="gap-1"
            >
              {account.verified ? (
                <ShieldCheck className="h-3 w-3" />
              ) : (
                <Shield className="h-3 w-3" />
              )}
              {account.verified ? "Verified" : "Unverified"}
            </Badge>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Account Status
            </p>
            <Badge variant={account.active ? "success" : "danger"} className="gap-1">
              {account.active ? "Active" : "Disabled"}
            </Badge>
          </div>
        </div>

        <Separator />

        <div className="flex flex-wrap gap-3">
          <Button
            variant="gradient"
            size="sm"
            disabled={account.verified}
            onClick={() => toast.success("Verification request submitted")}
          >
            <ShieldCheck className="mr-2 h-4 w-4" />
            Request Verification
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.success("Report downloaded")}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Instructor Report
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => window.open("/instructor/earnings", "_blank")}
          >
            View Earnings
            <ArrowUpRight className="h-3 w-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
