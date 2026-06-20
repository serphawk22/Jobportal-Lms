"use client";

import Link from "next/link";
import {
  CreditCard,
  Download,
  ChevronRight,
  ArrowUpRight,
  FileText,
  ShoppingCart,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/Badge";
import { Separator } from "@/components/ui/separator";

const orderHistory: {
  id: string;
  course: string;
  date: string;
  amount: string;
  status: "completed" | "refunded" | "pending";
}[] = [];

const paymentMethods: {
  type: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
}[] = [];

export function BillingSection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <CreditCard className="h-5 w-5 text-primary" />
          Billing & Purchases
        </CardTitle>
        <CardDescription>Manage your payment methods and view order history</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        {/* Payment Methods */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Payment Methods</h3>
            <Button variant="outline" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Payment Method
            </Button>
          </div>
          {paymentMethods.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed py-10 text-center">
              <div className="mb-3 rounded-2xl bg-muted/50 p-4">
                <CreditCard className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No payment methods yet</p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                Add a payment method to purchase courses
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paymentMethods.map((pm, i) => (
                <div key={i} className="flex items-center justify-between rounded-xl border p-4">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">
                        {pm.type} ending in {pm.last4}
                      </p>
                      <p className="text-xs text-muted-foreground">Expires {pm.expiry}</p>
                    </div>
                  </div>
                  {pm.isDefault && <Badge variant="default">Default</Badge>}
                </div>
              ))}
            </div>
          )}
        </div>

        <Separator />

        {/* Order History */}
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Order History</h3>
            <Button variant="ghost" size="sm">
              View All
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </div>
          {orderHistory.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl border border-dashed py-10 text-center">
              <div className="mb-3 rounded-2xl bg-muted/50 p-4">
                <ShoppingCart className="h-8 w-8 text-muted-foreground/60" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">No orders yet</p>
              <p className="mt-1 text-xs text-muted-foreground/60">
                Your purchase history will appear here
              </p>
              <Button asChild variant="gradient" size="sm" className="mt-4">
                <Link href="/courses">
                  Browse Courses
                  <ArrowUpRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left font-medium">Course</th>
                    <th className="px-4 py-3 text-left font-medium">Date</th>
                    <th className="px-4 py-3 text-left font-medium">Amount</th>
                    <th className="px-4 py-3 text-left font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {orderHistory.map((order) => (
                    <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-medium">{order.course}</td>
                      <td className="px-4 py-3 text-muted-foreground">{order.date}</td>
                      <td className="px-4 py-3">{order.amount}</td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            order.status === "completed" ? "success" :
                            order.status === "refunded" ? "warning" : "default"
                          }
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm">
                          <Download className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
