"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowUpRight, ArrowDownRight, Wallet, TrendingUp, CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

interface SummaryProps {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
}

export function ProfitSummary({ totalRevenue, totalExpenses, netProfit }: SummaryProps) {
  const formatIDR = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium text-muted-foreground">total pendapatan</CardTitle>
          <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center">
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIDR(totalRevenue)}</div>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            <span className="text-emerald-600 flex items-center font-medium">
              <ArrowUpRight className="h-3 w-3" /> +12%
            </span>{" "}
            dari bulan lalu
          </p>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium text-muted-foreground">total pengeluaran</CardTitle>
          <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center">
            <CreditCard className="h-4 w-4 text-rose-600" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIDR(totalExpenses)}</div>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
            <span className="text-rose-600 flex items-center font-medium">
              <ArrowUpRight className="h-3 w-3" /> +4%
            </span>{" "}
            dari bulan lalu
          </p>
        </CardContent>
      </Card>

      <Card className={cn(
        "border-none shadow-sm overflow-hidden text-white",
        netProfit >= 0 ? "bg-accent" : "bg-rose-500"
      )}>
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-sm font-medium opacity-90">laba bersih</CardTitle>
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
            <Wallet className="h-4 w-4 text-white" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatIDR(netProfit)}</div>
          <p className="text-xs opacity-80 flex items-center gap-1 mt-1">
            {netProfit >= 0 ? (
              <span className="flex items-center font-medium">
                <ArrowUpRight className="h-3 w-3" /> performa baik
              </span>
            ) : (
              <span className="flex items-center font-medium">
                <ArrowDownRight className="h-3 w-3" /> rugi bersih
              </span>
            )}
            periode saat ini
          </p>
        </CardContent>
      </Card>
    </div>
  );
}