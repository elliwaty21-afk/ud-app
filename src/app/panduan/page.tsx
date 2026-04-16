"use client"

import { motion } from "framer-motion";
import { 
  BookOpen, 
  LayoutDashboard, 
  PlusCircle, 
  ArrowLeftRight, 
  FileText, 
  PieChart, 
  ArrowLeft,
  ChevronRight,
  Info,
  CheckCircle2,
  Lightbulb,
  Building2,
  Calculator
} from "lucide-react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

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

export default function PanduanPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b bg-white sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-primary font-bold">
            <ArrowLeft className="h-4 w-4" /> Kembali ke beranda
          </Link>
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="font-semibold text-primary capitalize">panduan manual aplikasi</span>
          </div>
          <div className="w-24"></div> {/* Spacer */}
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-5xl">
        <motion.div 
          className="space-y-12"
          initial="hidden"
          animate="visible"
          variants={containerVariants}
        >
          {/* Hero Panduan */}
          <motion.div variants={itemVariants} className="space-y-4 text-center">
            <h1 className="text-4xl font-bold tracking-tight text-primary capitalize">Pusat Bantuan & Panduan Pengguna</h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Pelajari cara menggunakan Cuan Dashboard untuk mengoptimalkan operasional dan profitabilitas unit SPPG Anda secara efektif.
            </p>
          </motion.div>

          {/* Navigation Tabs */}
          <motion.div variants={itemVariants}>
            <Tabs defaultValue="pengenalan" className="space-y-10">
              <div className="flex justify-center">
                <TabsList className="bg-accent/50 p-1 h-12 capitalize overflow-x-auto max-w-full justify-start md:justify-center">
                  <TabsTrigger value="pengenalan" className="px-6">Pengenalan</TabsTrigger>
                  <TabsTrigger value="dashboard" className="px-6">Dashboard</TabsTrigger>
                  <TabsTrigger value="input" className="px-6">Input Data</TabsTrigger>
                  <TabsTrigger value="perbandingan" className="px-6">Perbandingan</TabsTrigger>
                  <TabsTrigger value="pengajuan" className="px-6">Pengajuan</TabsTrigger>
                  <TabsTrigger value="analisis" className="px-6">Analisis & AI</TabsTrigger>
                </TabsList>
              </div>

              {/* Content: Pengenalan */}
              <TabsContent value="pengenalan" className="space-y-8 animate-in fade-in duration-500">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <h2 className="text-2xl font-bold text-primary capitalize">Apa Itu Cuan Dashboard?</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Cuan Dashboard adalah platform manajemen finansial khusus untuk unit Satuan Pelayanan Pemenuhan Gizi (SPPG). Aplikasi ini membantu Anda mengontrol harga bahan makanan agar tetap sesuai dengan anggaran namun tetap menghasilkan margin yang sehat.
                    </p>
                    <div className="space-y-3">
                      <div className="flex gap-3 items-start">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-sm">Otomatisasi perhitungan margin per unit.</span>
                      </div>
                      <div className="flex gap-3 items-start">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-sm">Standarisasi pelaporan logistik SPPG.</span>
                      </div>
                      <div className="flex gap-3 items-start">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="text-sm">Identifikasi harga suplier yang tidak kompetitif secara instan.</span>
                      </div>
                    </div>
                  </div>
                  <Card className="border-muted-foreground/10 bg-accent/20">
                    <CardContent className="p-8 space-y-4">
                      <h3 className="font-semibold flex items-center gap-2 capitalize"><Info className="h-4 w-4 text-primary" /> Alur Kerja Utama</h3>
                      <ol className="space-y-4 text-sm text-muted-foreground">
                        <li className="flex gap-3">
                          <span className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px]">1</span>
                          <span>Daftarkan data SPPG dan personalia melalui menu <strong>Input Data</strong>.</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px]">2</span>
                          <span>Buat laporan perbandingan harga HET vs Suplier di menu <strong>Perbandingan Harga</strong>.</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px]">3</span>
                          <span>Pantau status pengajuan dan unduh berkas excel di menu <strong>Pengajuan</strong>.</span>
                        </li>
                        <li className="flex gap-3">
                          <span className="bg-primary text-white w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-[10px]">4</span>
                          <span>Tinjau performa unit di menu <strong>Analisis</strong>.</span>
                        </li>
                      </ol>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Content: Dashboard */}
              <TabsContent value="dashboard" className="space-y-8 animate-in fade-in duration-500">
                <Card className="border-muted-foreground/10 overflow-hidden">
                  <div className="grid md:grid-cols-3">
                    <div className="p-8 bg-accent/10 border-r border-muted-foreground/10 space-y-4">
                      <LayoutDashboard className="h-10 w-10 text-primary" />
                      <h2 className="text-xl font-bold capitalize">Dashboard Ringkasan</h2>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        Pusat kendali utama yang memberikan gambaran cepat mengenai kondisi seluruh unit SPPG Anda.
                      </p>
                    </div>
                    <div className="p-8 md:col-span-2 space-y-6">
                      <div className="grid sm:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <h4 className="font-semibold text-primary capitalize">Statistik Operasional</h4>
                          <p className="text-xs text-muted-foreground">Menampilkan jumlah SPPG aktif, laporan yang siap dicairkan, dan laporan yang butuh pemeriksaan manual.</p>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-semibold text-primary capitalize">Akses Cepat</h4>
                          <p className="text-xs text-muted-foreground">Pintasan langsung untuk membuat laporan baru atau melihat daftar pengajuan aktif.</p>
                        </div>
                      </div>
                      <Separator className="bg-muted-foreground/10" />
                      <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-100 flex gap-3 italic text-xs text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        Tips: Perhatikan metrik "Perlu Periksa" secara rutin untuk menjaga kestabilan margin operasional Anda.
                      </div>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              {/* Content: Input Data */}
              <TabsContent value="input" className="space-y-8 animate-in fade-in duration-500">
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/5 p-2 rounded-lg"><PlusCircle className="h-5 w-5 text-primary" /></div>
                      <h2 className="text-xl font-bold capitalize">Manajemen Data Master SPPG</h2>
                    </div>
                    <p className="text-muted-foreground">
                      Sebelum membuat laporan perbandingan, Anda wajib mendaftarkan unit SPPG beserta personalia penanggung jawabnya.
                    </p>
                    <ul className="space-y-4">
                      <li className="flex gap-3">
                        <Building2 className="h-5 w-5 text-primary/40 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold capitalize">Segmen Detail SPPG</p>
                          <p className="text-xs text-muted-foreground">Isi nama unit dan alamat kantor operasional secara lengkap.</p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <Building2 className="h-5 w-5 text-primary/40 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold capitalize">Segmen Personalia</p>
                          <p className="text-xs text-muted-foreground">Daftarkan Kepala SPPG, Akuntan, Ahli Gizi, dan Asisten Lapangan untuk data administrasi.</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                  <Card className="border-muted-foreground/10 bg-white">
                    <CardHeader>
                      <CardTitle className="text-sm font-semibold capitalize">Fitur Khusus</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs text-muted-foreground leading-relaxed">
                      <p>
                        <strong>Validasi Input:</strong> Jika Anda mengosongkan data wajib, sistem akan memberikan peringatan berupa animasi bergetar (shake) dan outline merah untuk membantu Anda mengidentifikasi kolom yang terlewat.
                      </p>
                      <p>
                        <strong>Edit & Hapus:</strong> Anda dapat memperbarui data personalia kapan saja melalui menu aksi di sebelah kanan tabel daftar SPPG.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              {/* Content: Perbandingan Harga */}
              <TabsContent value="perbandingan" className="space-y-8 animate-in fade-in duration-500">
                <Card className="border-muted-foreground/10 bg-white">
                  <CardContent className="p-10 space-y-8">
                    <div className="flex flex-col md:flex-row gap-10 items-start">
                      <div className="space-y-4 flex-1">
                        <div className="bg-primary/5 p-3 rounded-xl w-fit"><Calculator className="h-8 w-8 text-primary" /></div>
                        <h2 className="text-2xl font-bold text-primary capitalize">Kalkulator Perbandingan Cerdas</h2>
                        <p className="text-muted-foreground leading-relaxed">
                          Fitur utama untuk menghitung selisih antara harga eceran tertinggi (HET) dengan harga penawaran suplier.
                        </p>
                      </div>
                      <div className="grid gap-6 flex-1 w-full">
                        <div className="p-4 rounded-xl border border-muted-foreground/10 space-y-2 bg-accent/5">
                          <h4 className="font-semibold text-sm capitalize">Penentuan Margin Target</h4>
                          <p className="text-[10px] text-muted-foreground leading-relaxed">Tentukan target keuntungan (dalam persen) yang ingin dicapai. Sistem akan mengevaluasi setiap item berdasarkan angka ini.</p>
                        </div>
                        <div className="p-4 rounded-xl border border-muted-foreground/10 space-y-2 bg-accent/5">
                          <h4 className="font-semibold text-sm capitalize">Fitur Rekomendasi Harga</h4>
                          <p className="text-[10px] text-muted-foreground leading-relaxed">Jika margin sebuah item di bawah target, tombol "Rekomendasi" akan muncul. AI akan menghitungkan berapa harga HET yang pas atau berapa maksimal harga suplier yang bisa diterima.</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Content: Pengajuan */}
              <TabsContent value="pengajuan" className="space-y-8 animate-in fade-in duration-500">
                <div className="grid md:grid-cols-2 gap-12 items-start">
                  <div className="space-y-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-primary/5 p-2 rounded-lg"><FileText className="h-5 w-5 text-primary" /></div>
                      <h2 className="text-xl font-bold capitalize">Manajemen Laporan & Ekspor</h2>
                    </div>
                    <p className="text-muted-foreground leading-relaxed">
                      Seluruh laporan perbandingan yang Anda simpan akan tercatat di sini. Anda dapat memantau status persetujuan berdasarkan ketercapaian margin.
                    </p>
                    <div className="space-y-4">
                      <div className="flex gap-4 p-4 rounded-lg bg-emerald-50 border border-emerald-100">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-emerald-800 capitalize">Status Siap Pencairan</p>
                          <p className="text-[10px] text-emerald-700/80">Seluruh item dalam laporan memenuhi atau melebihi target margin yang Anda tentukan.</p>
                        </div>
                      </div>
                      <div className="flex gap-4 p-4 rounded-lg bg-amber-50 border border-amber-100">
                        <Info className="h-5 w-5 text-amber-600 shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-amber-800 capitalize">Status Periksa</p>
                          <p className="text-[10px] text-amber-700/80">Terdapat satu atau lebih item yang marginnya di bawah target. Anda disarankan meninjau ulang harga penawaran.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-6">
                    <h3 className="font-semibold capitalize">Opsi Menu Aksi</h3>
                    <ul className="space-y-4 text-sm text-muted-foreground">
                      <li className="flex items-center gap-3 border-b border-muted-foreground/5 pb-2">
                        <ChevronRight className="h-3 w-3 text-primary" />
                        <strong>Lihat Pengajuan:</strong> Menampilkan rincian item dalam format dialog pop-up.
                      </li>
                      <li className="flex items-center gap-3 border-b border-muted-foreground/5 pb-2">
                        <ChevronRight className="h-3 w-3 text-primary" />
                        <strong>Edit Data:</strong> Memuat kembali data laporan ke halaman perbandingan untuk diubah.
                      </li>
                      <li className="flex items-center gap-3 border-b border-muted-foreground/5 pb-2">
                        <ChevronRight className="h-3 w-3 text-primary" />
                        <strong>Unduh Detail/Rangkuman:</strong> Membuat file Excel profesional via ExcelJS.
                      </li>
                    </ul>
                  </div>
                </div>
              </TabsContent>

              {/* Content: Analisis */}
              <TabsContent value="analisis" className="space-y-8 animate-in fade-in duration-500">
                <div className="grid md:grid-cols-3 gap-6">
                  <Card className="md:col-span-2 border-muted-foreground/10 bg-white">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 capitalize"><PieChart className="h-5 w-5 text-primary" /> Visualisasi Performa</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6 text-sm text-muted-foreground">
                      <p>
                        Halaman ini menampilkan data agregat dari seluruh pengajuan Anda dalam bentuk grafik interaktif:
                      </p>
                      <ul className="list-disc pl-5 space-y-2">
                        <li>Distribusi status laporan untuk melihat tingkat kepatuhan margin.</li>
                        <li>Tren rata-rata margin pada 5 pengajuan terakhir.</li>
                        <li>Kartu skor efisiensi operasional.</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="bg-primary/5 border-primary/10">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-primary capitalize"><Lightbulb className="h-5 w-5" /> AI Insight Panel</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-xs text-muted-foreground">
                      <p>
                        Fitur kecerdasan buatan (GenAI) yang menganalisis total pendapatan dan pengeluaran Anda.
                      </p>
                      <p>
                        Cukup klik "Generate Insight" untuk mendapatkan ringkasan strategis, poin-poin analisis bisnis, dan rekomendasi langkah nyata untuk meningkatkan laba SPPG Anda secara otomatis.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>
            </Tabs>
          </motion.div>

          {/* Footer Panduan */}
          <motion.div variants={itemVariants} className="pt-12 text-center border-t border-muted-foreground/10">
            <h3 className="font-semibold text-primary mb-4 capitalize">Masih Butuh Bantuan?</h3>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button asChild className="bg-primary text-white h-11 px-8 capitalize">
                <Link href="/dashboard">Masuk Ke Aplikasi</Link>
              </Button>
              <Button variant="outline" className="h-11 px-8 capitalize border-muted-foreground/20">
                Hubungi IT Support
              </Button>
            </div>
          </motion.div>
        </motion.div>
      </main>
    </div>
  );
}
