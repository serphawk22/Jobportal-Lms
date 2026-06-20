"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  Link2,
  Globe,
  Code2,
  ExternalLink,
  Video,
  CreditCard,
  Landmark,
  Unlink,
  Check,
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
import { Badge } from "@/components/ui/Badge";
import type { Integration } from "../types";

const defaultIntegrations: Integration[] = [
  {
    id: "google",
    name: "Google",
    description: "Connect your Google account for analytics and SSO",
    icon: "globe",
    connected: false,
  },
  {
    id: "github",
    name: "GitHub",
    description: "Link your GitHub for developer portfolio",
    icon: "code",
    connected: false,
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    description: "Sync your professional instructor profile",
    icon: "external",
    connected: false,
  },
  {
    id: "zoom",
    name: "Zoom",
    description: "Schedule and host live classes via Zoom",
    icon: "video",
    connected: false,
  },
  {
    id: "stripe",
    name: "Stripe",
    description: "Process payments and manage payouts",
    icon: "credit",
    connected: false,
  },
  {
    id: "razorpay",
    name: "Razorpay",
    description: "Indian payment gateway for INR transactions",
    icon: "bank",
    connected: false,
  },
];

const iconMap: Record<string, React.ElementType> = {
  globe: Globe,
  code: Code2,
  external: ExternalLink,
  video: Video,
  credit: CreditCard,
  bank: Landmark,
};

export function IntegrationsSection() {
  const [integrations, setIntegrations] = useState(defaultIntegrations);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/instructor/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.integrations) {
          setIntegrations((prev) =>
            prev.map((int) => ({
              ...int,
              connected: data.integrations[int.id]?.connected ?? false,
            }))
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleConnection = async (id: string) => {
    setConnecting(id);
    try {
      const updated = integrations.map((int) =>
        int.id === id ? { ...int, connected: !int.connected } : int
      );
      const res = await fetch("/api/instructor/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          integrations: Object.fromEntries(
            updated.map((int) => [int.id, { connected: int.connected }])
          ),
        }),
      });
      if (!res.ok) throw new Error("Failed to update");
      setIntegrations(updated);
      const int = updated.find((i) => i.id === id);
      toast.success(
        int?.connected
          ? `${int.name} connected`
          : `${int?.name} disconnected`
      );
    } catch {
      toast.error("Failed to update integration");
    } finally {
      setConnecting(null);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Link2 className="h-5 w-5 text-primary" />
          Integrations
        </CardTitle>
        <CardDescription>
          Connect your accounts to enhance your teaching experience
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {integrations.map((integration) => {
          const Icon = iconMap[integration.icon] || Link2;
          const isConnecting = connecting === integration.id;
          return (
            <motion.div
              key={integration.id}
              layout
              className="flex items-center justify-between rounded-xl border p-4 transition-colors hover:bg-accent/30"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 rounded-lg p-2 ${
                    integration.connected
                      ? "bg-emerald-500/10 text-emerald-500"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{integration.name}</p>
                    {integration.connected && (
                      <Badge variant="success" className="gap-1">
                        <Check className="h-3 w-3" />
                        Connected
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {integration.description}
                  </p>
                </div>
              </div>
              <Button
                variant={integration.connected ? "outline" : "default"}
                size="sm"
                onClick={() => toggleConnection(integration.id)}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : integration.connected ? (
                  <Unlink className="mr-2 h-4 w-4" />
                ) : (
                  <Link2 className="mr-2 h-4 w-4" />
                )}
                {isConnecting
                  ? "Processing..."
                  : integration.connected
                  ? "Disconnect"
                  : "Connect"}
              </Button>
            </motion.div>
          );
        })}
      </CardContent>
    </Card>
  );
}
