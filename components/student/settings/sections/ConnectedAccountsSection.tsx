"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Link2,
  Link,
  Unlink,
  Check,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/Badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

interface ConnectedAccount {
  id: string;
  name: string;
  icon: string;
  connected: boolean;
  email?: string;
  color: string;
}

const accounts: ConnectedAccount[] = [
  {
    id: "google",
    name: "Google",
    icon: "G",
    connected: false,
    color: "bg-blue-500",
  },
  {
    id: "github",
    name: "GitHub",
    icon: "GH",
    connected: false,
    color: "bg-gray-700 dark:bg-gray-600",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    icon: "LI",
    connected: false,
    color: "bg-blue-700",
  },
];

export function ConnectedAccountsSection() {
  const [connectedAccounts, setConnectedAccounts] = useState<ConnectedAccount[]>(accounts);
  const [connecting, setConnecting] = useState<string | null>(null);

  const toggleConnection = (id: string) => {
    setConnecting(id);
    setTimeout(() => {
      setConnectedAccounts((prev) =>
        prev.map((acc) =>
          acc.id === id
            ? {
                ...acc,
                connected: !acc.connected,
                email: !acc.connected ? `user@${id}.com` : undefined,
              }
            : acc
        )
      );
      setConnecting(null);
    }, 800);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Link2 className="h-5 w-5 text-primary" />
          Connected Accounts
        </CardTitle>
        <CardDescription>Connect your accounts for seamless login and sharing</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {connectedAccounts.map((account, idx) => (
          <motion.div key={account.id}>
            {idx > 0 && <Separator className="mb-4" />}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className={account.color + " text-white text-xs font-bold"}>
                    {account.icon}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{account.name}</p>
                  {account.connected && account.email ? (
                    <p className="text-xs text-muted-foreground">{account.email}</p>
                  ) : (
                    <p className="text-xs text-muted-foreground">Not connected</p>
                  )}
                </div>
              </div>
              <motion.div whileTap={{ scale: 0.95 }}>
                {account.connected ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleConnection(account.id)}
                    disabled={connecting === account.id}
                    className="text-destructive hover:text-destructive"
                  >
                    {connecting === account.id ? (
                      <AlertCircle className="mr-2 h-4 w-4 animate-pulse" />
                    ) : (
                      <Unlink className="mr-2 h-4 w-4" />
                    )}
                    Disconnect
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleConnection(account.id)}
                    disabled={connecting === account.id}
                  >
                    {connecting === account.id ? (
                      <AlertCircle className="mr-2 h-4 w-4 animate-pulse" />
                    ) : (
                      <Link className="mr-2 h-4 w-4" />
                    )}
                    Connect
                  </Button>
                )}
              </motion.div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  );
}
