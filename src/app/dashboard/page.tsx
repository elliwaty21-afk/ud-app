"use client"

import { motion } from "framer-motion";
import { 
  Building2, 
  FileCheck, 
  AlertCircle, 
  ArrowRight,
  ClipboardList
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSppg } from "@/hooks/use-sppg";
import { useSubmissions } from "@/hooks/use-submissions";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";

const containerVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function DashboardPage() {
  const { sppgs, isLoaded: sppgLoaded } = useSppg();
  const { getStats, isLoaded: subLoaded } = useSubmissions();
  const stats = getStats();

  if (!sppgLoaded || !subLoaded) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-10 max-w-7xl"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-semibold text-primary tracking-tight">Ringkasan operasional</h1>
        <p className="text-muted-foreground text-sm">Selamat datang di Cuan Dashboard. Berikut ringkasan aktivitas SPPG Anda.</p>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-6 md:grid-cols-3">
        <Card className="border-none shadow-sm bg-accent/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Total SPPG</CardTitle>
            <Building2 className="h-4 w-4 text-primary opacity-50" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{sppgs.length}</div>
            <p className="text-[10px] text-muted-foreground mt-1">Unit terdaftar dalam sistem</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-emerald-50/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Siap Pencairan</CardTitle>
            <FileCheck className="h-4 w-4 text-emerald-600 opacity-50" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-emerald-700">{stats.ready}</div>
            <p className="text-[10px] text-emerald-600/70 mt-1">Laporan memenuhi target margin</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-amber-50/50">
          <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
            <CardTitle className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Perlu Periksa</CardTitle>
            <AlertCircle className="h-4 w-4 text-amber-600 opacity-50" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-amber-700">{stats.review}</div>
            <p className="text-[10px] text-amber-600/70 mt-1">Laporan di bawah target margin</p>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="grid gap-8 md:grid-cols-2">
        <Card className="border-muted-foreground/10 bg-white">
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <ClipboardList className="h-4 w-4 text-primary" /> Akses Cepat
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild variant="outline" className="w-full justify-between h-12 border-muted-foreground/10 hover:bg-accent/50 group no-uppercase">
              <Link href="/dashboard/perbandingan">
                Buat laporan perbandingan baru
                <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-between h-12 border-muted-foreground/10 hover:bg-accent/50 group no-uppercase">
              <Link href="/dashboard/pengajuan">
                Lihat daftar pengajuan aktif
                <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-all" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <div className="bg-primary/5 rounded-xl p-6 flex flex-col justify-center border border-primary/10">
          <h3 className="text-sm font-semibold text-primary mb-2">Pemberitahuan Sistem</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Pastikan setiap data SPPG telah memiliki personalia yang lengkap sebelum membuat pengajuan. Status <strong>Siap Pencairan</strong> akan mempercepat proses administrasi keuangan Anda.
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
