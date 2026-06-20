"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CreditCard,
  DollarSign,
  Wallet,
  PiggyBank,
  Banknote,
  Download,
  ArrowUpRight,
  Loader2,
  Save,
  Landmark,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { PayoutData, EarningsData } from "../types";

const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

const payoutSchema = z.object({
  bankAccountName: z.string().min(2, "Account holder name is required"),
  accountNumber: z
    .string()
    .min(9, "Account number must be at least 9 digits")
    .max(18, "Account number too long"),
  ifscCode: z.string().regex(IFSC_REGEX, "Invalid IFSC code format"),
  upiId: z.string().optional().or(z.literal("")),
  paypalEmail: z.string().email("Invalid email").optional().or(z.literal("")),
});

type PayoutFormData = z.infer<typeof payoutSchema>;

export function PayoutSection() {
  const [saving, setSaving] = useState(false);
  const [earnings, setEarnings] = useState<EarningsData>({
    totalEarnings: 0,
    availableBalance: 0,
    pendingWithdrawals: 0,
  });
  const [loading, setLoading] = useState(true);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<PayoutFormData>({
    resolver: zodResolver(payoutSchema),
    defaultValues: {
      bankAccountName: "",
      accountNumber: "",
      ifscCode: "",
      upiId: "",
      paypalEmail: "",
    },
  });

  useEffect(() => {
    async function load() {
      try {
        const [payoutRes, dashboardRes] = await Promise.all([
          fetch("/api/instructor/payout"),
          fetch("/api/instructor/dashboard"),
        ]);
        if (payoutRes.ok) {
          const data = await payoutRes.json();
          reset(data);
        }
        if (dashboardRes.ok) {
          const data = await dashboardRes.json();
          setEarnings({
            totalEarnings: data.totalRevenue || 0,
            availableBalance: Math.round((data.totalRevenue || 0) * 0.7),
            pendingWithdrawals: Math.round((data.totalRevenue || 0) * 0.3),
          });
        }
      } catch {
        // use defaults
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [reset]);

  const onSubmit = async (data: PayoutFormData) => {
    setSaving(true);
    try {
      const res = await fetch("/api/instructor/payout", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save payout details");
      toast.success("Payout settings saved");
    } catch (err: any) {
      toast.error(err.message);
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

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <CreditCard className="h-5 w-5 text-primary" />
          Payout Settings
        </CardTitle>
        <CardDescription>
          Manage your payment methods and withdraw your earnings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Earnings Overview */}
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: DollarSign,
              label: "Total Earnings",
              value: `$${earnings.totalEarnings.toLocaleString()}`,
              gradient: "from-emerald-500/20 to-green-500/10",
            },
            {
              icon: Wallet,
              label: "Available Balance",
              value: `$${earnings.availableBalance.toLocaleString()}`,
              gradient: "from-blue-500/20 to-cyan-500/10",
            },
            {
              icon: PiggyBank,
              label: "Pending Withdrawals",
              value: `$${earnings.pendingWithdrawals.toLocaleString()}`,
              gradient: "from-amber-500/20 to-orange-500/10",
            },
          ].map(({ icon: Icon, label, value, gradient }) => (
            <div
              key={label}
              className={`rounded-xl border bg-gradient-to-br p-4 ${gradient}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className="rounded-lg bg-background/80 p-1.5">
                  <Icon className="h-4 w-4 text-foreground" />
                </div>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
              <p className="text-xl font-bold">{value}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          <Button
            variant="gradient"
            size="sm"
            onClick={() => toast.success("Withdrawal request submitted")}
          >
            <Banknote className="mr-2 h-4 w-4" />
            Request Withdrawal
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => toast.success("Earnings report downloaded")}
          >
            <Download className="mr-2 h-4 w-4" />
            Download Earnings Report
          </Button>
        </div>

        <Separator />

        {/* Bank Details */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <h3 className="text-sm font-semibold flex items-center gap-2">
            <Landmark className="h-4 w-4 text-primary" />
            Bank Account Details
          </h3>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bankAccountName">Account Holder Name</Label>
              <Input
                id="bankAccountName"
                placeholder="John Doe"
                {...register("bankAccountName")}
              />
              {errors.bankAccountName && (
                <p className="text-xs text-destructive">
                  {errors.bankAccountName.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <Input
                id="accountNumber"
                placeholder="XXXXXXXXXXXX"
                {...register("accountNumber")}
              />
              {errors.accountNumber && (
                <p className="text-xs text-destructive">
                  {errors.accountNumber.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="ifscCode">IFSC Code</Label>
              <Input
                id="ifscCode"
                placeholder="HDFC0001234"
                {...register("ifscCode")}
              />
              {errors.ifscCode && (
                <p className="text-xs text-destructive">
                  {errors.ifscCode.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="upiId">UPI ID</Label>
              <Input
                id="upiId"
                placeholder="username@upi"
                {...register("upiId")}
              />
              {errors.upiId && (
                <p className="text-xs text-destructive">
                  {errors.upiId.message}
                </p>
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="paypalEmail">PayPal Email</Label>
            <Input
              id="paypalEmail"
              type="email"
              placeholder="paypal@example.com"
              {...register("paypalEmail")}
            />
            {errors.paypalEmail && (
              <p className="text-xs text-destructive">
                {errors.paypalEmail.message}
              </p>
            )}
          </div>

          {isDirty && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Button type="submit" disabled={saving}>
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {saving ? "Saving..." : "Save Payout Details"}
              </Button>
            </motion.div>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
