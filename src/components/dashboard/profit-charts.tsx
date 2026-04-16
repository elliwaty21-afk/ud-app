"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from "recharts";

// Data dikosongkan untuk persiapan produksi
const data: any[] = [];

const chartConfig = {
  pendapatan: {
    label: "Pendapatan",
    color: "hsl(var(--chart-1))",
  },
  pengeluaran: {
    label: "Pengeluaran",
    color: "hsl(var(--chart-2))",
  },
};

export function ProfitCharts() {
  const hasData = data.length > 0;

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">tren pendapatan & pengeluaran</CardTitle>
          <CardDescription>perbandingan bulanan dalam 6 bulan terakhir</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            {hasData ? (
              <ChartContainer config={chartConfig}>
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorPendapatan" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-pendapatan)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--color-pendapatan)" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPengeluaran" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-pengeluaran)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--color-pengeluaran)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} />
                  <YAxis hide />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area 
                    type="monotone" 
                    dataKey="pendapatan" 
                    stroke="var(--color-pendapatan)" 
                    fillOpacity={1} 
                    fill="url(#colorPendapatan)" 
                  />
                  <Area 
                    type="monotone" 
                    dataKey="pengeluaran" 
                    stroke="var(--color-pengeluaran)" 
                    fillOpacity={1} 
                    fill="url(#colorPengeluaran)" 
                  />
                </AreaChart>
              </ChartContainer>
            ) : (
              <p className="text-xs text-muted-foreground italic">Belum ada data transaksi untuk ditampilkan.</p>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">distribusi laba bersih</CardTitle>
          <CardDescription>analisis efisiensi biaya per bulan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] flex items-center justify-center">
            {hasData ? (
              <ChartContainer config={chartConfig}>
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tickMargin={10} />
                  <YAxis hide />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar 
                    dataKey="pendapatan" 
                    fill="var(--color-pendapatan)" 
                    radius={[4, 4, 0, 0]} 
                    barSize={30}
                  />
                  <Bar 
                    dataKey="pengeluaran" 
                    fill="var(--color-pengeluaran)" 
                    radius={[4, 4, 0, 0]} 
                    barSize={30}
                  />
                </BarChart>
              </ChartContainer>
            ) : (
              <p className="text-xs text-muted-foreground italic">Belum ada data distribusi untuk ditampilkan.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
