
"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion";
import { 
  PieChart as PieIcon, 
  TrendingUp, 
  BarChart3, 
  Target,
  Info,
  AlertTriangle,
  Search,
  ArrowRight,
  ClipboardCheck,
  CheckCircle2,
  Calculator,
  ArrowDownCircle,
  ArrowUpCircle,
  TrendingDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  Bar, 
  BarChart, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  Pie,
  PieChart as RePieChart
} from "recharts";
import { useSubmissions, Submission, SubmissionItem } from "@/hooks/use-submissions";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { Decimal } from 'decimal.js';
import { useSearchParams } from "next/navigation";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

interface CalculationResult {
  adjustmentPerUnit: number;
  totalAdjustment: number;
  isCovered: boolean;
  surplusItems: SubmissionItem[];
  deficitItems: SubmissionItem[];
  targetProfit: number;
  actualProfit: number;
  gap: number;
  totalQtySurplus: number;
}

export default function AnalisisPage() {
  const { submissions, isLoaded } = useSubmissions();
  const searchParams = useSearchParams();
  const [selectedAuditId, setSelectedAuditId] = React.useState<string>("");
  const [auditResults, setAuditResults] = React.useState<{
    submission: Submission;
    failedItems: SubmissionItem[];
    passedItems: SubmissionItem[];
  } | null>(null);
  const [calcResult, setCalcResult] = React.useState<CalculationResult | null>(null);

  const runAuditForId = React.useCallback((auditId: string) => {
    const sub = submissions.find(s => s.id === auditId);
    if (!sub) {
        setAuditResults(null);
        return;
    };

    const targetMargin = new Decimal(sub.marginTarget);

    const failed = sub.items.filter(item => {
      if (item.hargaHet <= 0) return true;
      const margin = new Decimal(item.hargaHet).minus(item.hargaSuplier).dividedBy(item.hargaHet).times(100);
      return margin.lessThan(targetMargin);
    });

    const passed = sub.items.filter(item => {
      if (item.hargaHet <= 0) return false;
      const margin = new Decimal(item.hargaHet).minus(item.hargaSuplier).dividedBy(item.hargaHet).times(100);
      return margin.greaterThanOrEqualTo(targetMargin);
    });

    setAuditResults({
      submission: sub,
      failedItems: failed,
      passedItems: passed
    });
    setCalcResult(null); // Reset calculation
  }, [submissions]);

  React.useEffect(() => {
    if (isLoaded) {
        const idFromUrl = searchParams.get('id');
        if (idFromUrl) {
            const subExists = submissions.some(s => s.id === idFromUrl && s.status === 'Periksa');
            if (subExists) {
                setSelectedAuditId(idFromUrl);
                runAuditForId(idFromUrl);
            }
        }
    }
  }, [isLoaded, submissions, searchParams, runAuditForId]);

  if (!isLoaded) {
    return (
      <div className="space-y-6 p-4">
        <Skeleton className="h-10 w-48 rounded" />
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  const pendingSubmissions = submissions.filter(s => s.status === 'Periksa');

  const statusData = [
    { name: 'Siap Pencairan', value: submissions.filter(s => s.status === 'Siap pencairan').length, color: 'hsl(var(--chart-3))' },
    { name: 'Perlu Periksa', value: submissions.filter(s => s.status === 'Periksa').length, color: 'hsl(var(--chart-4))' },
  ];

  const marginData = submissions.slice(0, 5).map(s => {
    const target = new Decimal(s.marginTarget);
    let actual = new Decimal(0);
    if (s.items.length > 0) {
      const sumMargins = s.items.reduce((acc, item) => {
        if (item.hargaHet <= 0) return acc;
        const itemMargin = new Decimal(item.hargaHet).minus(item.hargaSuplier).dividedBy(item.hargaHet).times(100);
        return acc.plus(itemMargin);
      }, new Decimal(0));
      actual = sumMargins.dividedBy(s.items.length);
    }
    return {
      name: s.id,
      target: target.toNumber(),
      actual: actual.toNumber()
    }
  });

  const avgEfficiency = submissions.length > 0 
    ? (submissions.reduce((acc, s) => {
        let subMargin = new Decimal(0);
        if (s.items.length > 0) {
          subMargin = s.items.reduce((ia, item) => {
            if (item.hargaHet <= 0) return ia;
            return ia.plus(new Decimal(item.hargaHet).minus(item.hargaSuplier).dividedBy(item.hargaHet).times(100));
          }, new Decimal(0)).dividedBy(s.items.length);
        }
        return acc.plus(subMargin);
      }, new Decimal(0)).dividedBy(submissions.length)).toFixed(1)
    : "0";

  const complianceRate = submissions.length > 0
    ? Math.round((submissions.filter(s => s.status === 'Siap pencairan').length / submissions.length) * 100)
    : 0;

  const handleAudit = () => {
    if (selectedAuditId) {
      runAuditForId(selectedAuditId);
    }
  };

  const handleCalculate = () => {
    if (!auditResults) return;

    const sub = auditResults.submission;
    const targetMarginRatio = new Decimal(sub.marginTarget).dividedBy(100);

    const totalHetOriginal = sub.items.reduce((acc, item) => 
      acc.plus(new Decimal(item.hargaHet).times(item.quantity)), 
      new Decimal(0)
    );
    const targetProfitTotal = totalHetOriginal.times(targetMarginRatio);

    const actualProfitTotal = sub.items.reduce((acc, item) => 
      acc.plus(new Decimal(item.hargaHet).minus(item.hargaSuplier).times(item.quantity)), 
      new Decimal(0)
    );

    const gap = targetProfitTotal.minus(actualProfitTotal);

    if (gap.lessThanOrEqualTo(0)) {
      setCalcResult({
        adjustmentPerUnit: 0,
        totalAdjustment: 0,
        isCovered: true,
        surplusItems: auditResults.passedItems,
        deficitItems: [],
        targetProfit: targetProfitTotal.toNumber(),
        actualProfit: actualProfitTotal.toNumber(),
        gap: 0,
        totalQtySurplus: 0
      });
      return;
    }

    const totalQtySurplus = auditResults.passedItems.reduce((acc, item) => acc + item.quantity, 0);
    
    let adjustmentNeeded = gap.dividedBy(totalQtySurplus || 1);
    let isCovered = true;

    if (adjustmentNeeded.greaterThan(1500)) {
      adjustmentNeeded = new Decimal(1500);
      isCovered = false;
    }

    const finalAdjustmentPerUnit = adjustmentNeeded.toDecimalPlaces(0, Decimal.ROUND_CEIL);

    setCalcResult({
      adjustmentPerUnit: finalAdjustmentPerUnit.toNumber(),
      totalAdjustment: finalAdjustmentPerUnit.times(totalQtySurplus).toNumber(),
      isCovered,
      surplusItems: auditResults.passedItems,
      deficitItems: auditResults.failedItems,
      targetProfit: targetProfitTotal.toNumber(),
      actualProfit: actualProfitTotal.toNumber(),
      gap: gap.toNumber(),
      totalQtySurplus
    });
  };

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)
  }

  return (
    <motion.div 
      className="space-y-10 max-w-7xl pb-24"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={itemVariants} className="space-y-1">
        <h1 className="text-2xl font-semibold text-primary tracking-tight capitalize">Analisis Performa</h1>
        <p className="text-muted-foreground text-sm">Audit status operasional dan simulasi penyesuaian margin unit.</p>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="border-primary/10 shadow-none bg-primary/[0.02]">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2 capitalize">
              <ClipboardCheck className="h-4 w-4 text-primary" /> Audit Laporan Bermasalah
            </CardTitle>
            <CardDescription className="text-xs">Identifikasi item yang tidak memenuhi target margin dan hitung penyesuaian minimal.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <Select value={selectedAuditId} onValueChange={setSelectedAuditId}>
                  <SelectTrigger className="bg-white border-muted-foreground/20 h-10 no-uppercase text-xs">
                    <SelectValue placeholder="Pilih laporan 'Periksa'..." />
                  </SelectTrigger>
                  <SelectContent className="no-uppercase">
                    {pendingSubmissions.length === 0 ? (
                      <div className="p-4 text-center text-xs text-muted-foreground italic">Tidak ada laporan 'Periksa' saat ini.</div>
                    ) : (
                      pendingSubmissions.map(s => (
                        <SelectItem key={s.id} value={s.id} className="text-xs">
                          {s.id} - <span className="uppercase">{s.sppg}</span>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={handleAudit} 
                disabled={!selectedAuditId}
                className="bg-primary hover:bg-primary/90 text-white h-10 px-8 gap-2 no-uppercase text-xs"
              >
                <Search className="h-4 w-4" /> Periksa Laporan
              </Button>
            </div>

            <AnimatePresence mode="wait">
              {auditResults && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6 pt-4"
                >
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] font-bold text-muted-foreground tracking-widest capitalize">Temuan Audit: {auditResults.submission.id}</div>
                    <div className="flex gap-2">
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-100 gap-1 text-[10px] font-medium no-uppercase py-1">
                        <TrendingDown className="h-3 w-3" /> {auditResults.failedItems.length} Item Defisit
                      </Badge>
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 gap-1 text-[10px] font-medium no-uppercase py-1">
                        <TrendingUp className="h-3 w-3" /> {auditResults.passedItems.length} Item Surplus
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-[10px] font-bold text-destructive tracking-widest flex items-center gap-2 capitalize">
                      <AlertTriangle className="h-3 w-3" /> Daftar Item Defisit (Di Bawah {auditResults.submission.marginTarget}%)
                    </h4>
                    <div className="border border-destructive/10 rounded-lg overflow-hidden bg-white shadow-sm">
                      <Table>
                        <TableHeader className="bg-destructive/[0.03]">
                          <TableRow>
                            <TableHead className="text-[10px] font-semibold text-muted-foreground">Nama Bahan</TableHead>
                            <TableHead className="text-[10px] font-semibold text-muted-foreground text-right">Margin (%)</TableHead>
                            <TableHead className="text-[10px] font-semibold text-muted-foreground text-right">Kekurangan/Unit</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {auditResults.failedItems.map((item) => {
                            const hHet = new Decimal(item.hargaHet);
                            const hSup = new Decimal(item.hargaSuplier);
                            const margin = hHet.greaterThan(0) ? hHet.minus(hSup).dividedBy(hHet).times(100) : new Decimal(0);
                            const targetNominal = hHet.times(new Decimal(auditResults.submission.marginTarget).dividedBy(100));
                            const actualNominal = hHet.minus(hSup);
                            const unitGap = targetNominal.minus(actualNominal);
                            return (
                              <TableRow key={item.id}>
                                <TableCell className="p-4">
                                  <div className="text-xs font-medium">{item.nama}</div>
                                  <div className="text-[10px] text-muted-foreground">{item.spesifikasi} ({item.quantity} {item.satuan})</div>
                                </TableCell>
                                <TableCell className="text-right p-4">
                                  <span className="text-xs font-bold text-destructive font-mono">
                                    {margin.toFixed(1)}%
                                  </span>
                                </TableCell>
                                <TableCell className="text-right p-4 font-mono text-xs text-destructive">
                                  -{formatIDR(unitGap.toNumber())}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-2 py-4">
                    <Button 
                      onClick={handleCalculate}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2 shadow-sm no-uppercase px-10 text-xs h-10"
                    >
                      <Calculator className="h-4 w-4" /> Distribusikan Beban Margin ke Item Surplus
                    </Button>
                    <p className="text-[10px] text-muted-foreground italic text-center max-w-md">
                      Sistem akan memecah kekurangan profit secara merata ke seluruh unit item surplus (maks. Rp1.500/unit) untuk menyeimbangkan laporan.
                    </p>
                  </div>

                  <AnimatePresence>
                    {calcResult && (
                      <motion.div 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="space-y-6 pt-6 border-t border-muted-foreground/10"
                      >
                        <div className="p-6 rounded-xl bg-white border border-emerald-100 shadow-sm space-y-4">
                          <div className="flex items-center justify-between">
                            <h4 className="text-xs font-bold text-emerald-700 flex items-center gap-2 tracking-wider capitalize">
                              <CheckCircle2 className="h-4 w-4" /> Hasil Simulasi Distribusi
                            </h4>
                            {calcResult.isCovered ? (
                              <Badge className="bg-emerald-500 text-white no-uppercase text-[10px] font-medium py-1">Kekurangan Tertutup</Badge>
                            ) : (
                              <Badge variant="destructive" className="no-uppercase text-[10px] font-medium py-1">Masih Ada Gap Profit</Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100/50">
                              <div className="text-[9px] text-muted-foreground font-bold tracking-tight capitalize">Kekurangan Profit Total</div>
                              <div className="text-lg font-bold text-destructive font-mono">{formatIDR(calcResult.gap)}</div>
                            </div>
                            <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100/50">
                              <div className="text-[9px] text-muted-foreground font-bold tracking-tight capitalize">Beban Per Unit Surplus</div>
                              <div className="text-lg font-bold text-emerald-700 font-mono">+{formatIDR(calcResult.adjustmentPerUnit)} <span className="text-[9px] font-normal opacity-70">/ unit</span></div>
                            </div>
                            <div className="p-3 rounded-lg bg-emerald-50/50 border border-emerald-100/50">
                              <div className="text-[9px] text-muted-foreground font-bold tracking-tight capitalize">Total Penyesuaian</div>
                              <div className="text-lg font-bold text-emerald-700 font-mono">{formatIDR(calcResult.totalAdjustment)}</div>
                            </div>
                          </div>

                          <div className="text-[10px] text-muted-foreground bg-accent/30 p-4 rounded-lg leading-relaxed">
                            <span className="font-bold text-primary">Analisa:</span> {calcResult.isCovered 
                              ? `Kekurangan profit sebesar ${formatIDR(calcResult.gap)} berhasil dipecah merata ke ${calcResult.totalQtySurplus} unit item surplus. Setiap unit hanya perlu dinaikkan Rp${calcResult.adjustmentPerUnit.toLocaleString()} untuk mencapai target keseluruhan.` 
                              : `Gap terlalu besar. Meskipun menaikkan harga maksimal Rp1.500 pada seluruh item surplus, target profit keseluruhan masih kurang ${formatIDR(new Decimal(calcResult.gap).minus(calcResult.totalAdjustment).toNumber())}.`}
                          </div>

                          <div className="space-y-4 pt-2">
                            <h5 className="text-[10px] font-bold text-emerald-700 tracking-widest flex items-center gap-2 capitalize">
                              Target Penyesuaian <span className="uppercase">HET</span> Item Surplus
                            </h5>
                            <div className="border border-emerald-100 rounded-lg overflow-hidden bg-white">
                              <Table>
                                <TableHeader className="bg-emerald-50/30">
                                  <TableRow>
                                    <TableHead className="text-[10px] font-semibold text-muted-foreground">Nama Bahan</TableHead>
                                    <TableHead className="text-[10px] font-semibold text-muted-foreground text-right"><span className="uppercase">HET</span> Asli</TableHead>
                                    <TableHead className="text-[10px] font-semibold text-muted-foreground text-right text-emerald-600"><span className="uppercase">HET</span> Baru (+{calcResult.adjustmentPerUnit})</TableHead>
                                    <TableHead className="text-[10px] font-semibold text-muted-foreground text-right">Margin Baru</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {calcResult.surplusItems.map((item) => {
                                    const hHet = new Decimal(item.hargaHet);
                                    const newHet = hHet.plus(calcResult.adjustmentPerUnit);
                                    const newMargin = newHet.minus(item.hargaSuplier).dividedBy(newHet).times(100);
                                    return (
                                      <TableRow key={item.id}>
                                        <TableCell className="p-4">
                                          <div className="text-xs font-medium">{item.nama}</div>
                                          <div className="text-[10px] text-muted-foreground">{item.spesifikasi}</div>
                                        </TableCell>
                                        <TableCell className="text-right p-4 font-mono text-xs">{formatIDR(item.hargaHet)}</TableCell>
                                        <TableCell className="text-right p-4 font-mono text-xs font-bold text-emerald-600">{formatIDR(newHet.toNumber())}</TableCell>
                                        <TableCell className="text-right p-4 font-mono text-xs text-emerald-600 font-bold">{newMargin.toFixed(1)}%</TableCell>
                                      </TableRow>
                                    );
                                  })}
                                </TableBody>
                              </Table>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-8 md:grid-cols-2">
        <Card className="border-muted-foreground/10 shadow-none bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2 capitalize">
              <PieIcon className="h-4 w-4 text-primary" /> Distribusi Status Laporan
            </CardTitle>
            <CardDescription className="text-xs">Persentase pengajuan berdasarkan status persetujuan margin.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RePieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ fontSize: '11px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                </RePieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {statusData.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                  <span className="text-[10px] font-medium text-muted-foreground">{s.name} ({s.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-muted-foreground/10 shadow-none bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2 capitalize">
              <TrendingUp className="h-4 w-4 text-primary" /> Analisis Rata-Rata Margin
            </CardTitle>
            <CardDescription className="text-xs">Perbandingan target margin vs realisasi unit.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={marginData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--muted))" />
                  <XAxis dataKey="name" fontSize={9} axisLine={false} tickLine={false} />
                  <YAxis fontSize={9} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip 
                    cursor={{ fill: 'hsl(var(--accent)/0.5)' }}
                    contentStyle={{ fontSize: '11px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="target" fill="hsl(var(--muted-foreground)/0.2)" radius={[4, 4, 0, 0]} name="Target" />
                  <Bar dataKey="actual" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Realisasi" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-6 md:grid-cols-3">
        <div className="p-6 rounded-xl border border-muted-foreground/10 bg-white space-y-3">
          <div className="p-2 rounded-lg bg-primary/5 w-fit">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <h3 className="text-[10px] font-bold tracking-wider text-muted-foreground capitalize">Efisiensi Rata-Rata</h3>
          <div className="text-2xl font-bold">{avgEfficiency}%</div>
          <p className="text-[10px] text-muted-foreground font-medium">Margin rata-rata seluruh unit aktif</p>
        </div>

        <div className="p-6 rounded-xl border border-muted-foreground/10 bg-white space-y-3">
          <div className="p-2 rounded-lg bg-primary/5 w-fit">
            <Target className="h-5 w-5 text-primary" />
          </div>
          <h3 className="text-[10px] font-bold tracking-wider text-muted-foreground capitalize">Kepatuhan Target</h3>
          <div className="text-2xl font-bold">{complianceRate}%</div>
          <p className="text-[10px] text-muted-foreground font-medium">Laporan memenuhi syarat margin awal</p>
        </div>

        <div className="p-6 rounded-xl border border-primary/10 bg-primary/5 space-y-3 flex flex-col justify-center">
          <div className="flex items-center gap-2 text-primary font-bold text-[10px] tracking-wider mb-1 capitalize">
            <Info className="h-3.5 w-3.5" /> Metodologi Penyesuaian
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed italic">
            "Sistem menggunakan distribusi beban merata (dilusi) untuk menutupi gap margin. Hal ini memastikan kenaikan harga per unit tetap minimal dan tetap berada dalam koridor kebijakan <span className="uppercase">HET</span> daerah."
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
