import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, BarChart3, TrendingUp, ShieldCheck, Zap, BookOpen } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center border-b bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <Link className="flex items-center justify-center gap-2" href="#">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <TrendingUp className="text-white h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-primary capitalize">Cuan Dashboard</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:text-primary transition-colors capitalize" href="/panduan">
            Panduan
          </Link>
          <Link className="text-sm font-medium hover:text-primary transition-colors capitalize" href="#features">
            Fitur
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-background">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none text-primary capitalize">
                  Optimalkan Profit Operasional Gizi Anda
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  Platform cerdas untuk mengelola perbandingan harga HET dan suplier bagi Satuan Pelayanan Pemenuhan Gizi (SPPG).
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild size="lg" className="bg-primary hover:bg-primary/90 text-white capitalize h-12 px-8">
                  <Link href="/login">
                    Mulai Sekarang <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="capitalize h-12 px-8 border-muted-foreground/20">
                  <Link href="/panduan">
                    <BookOpen className="mr-2 h-4 w-4" /> Pelajari Aplikasi
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col items-center space-y-2 text-center">
                <div className="p-3 rounded-full bg-primary/5">
                  <BarChart3 className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold capitalize">Analisis Margin</h3>
                <p className="text-sm text-muted-foreground">Hitung selisih harga secara otomatis untuk memastikan target margin tercapai.</p>
              </div>
              <div className="flex flex-col items-center space-y-2 text-center">
                <div className="p-3 rounded-full bg-primary/5">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold capitalize">Ekspor Data Excel</h3>
                <p className="text-sm text-muted-foreground">Unduh laporan perbandingan harga dalam format Excel yang siap cetak.</p>
              </div>
              <div className="flex flex-col items-center space-y-2 text-center">
                <div className="p-3 rounded-full bg-primary/5">
                  <ShieldCheck className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold capitalize">Validasi Otomatis</h3>
                <p className="text-sm text-muted-foreground">Sistem peringatan dini untuk data yang tidak lengkap atau di bawah target.</p>
              </div>
              <div className="flex flex-col items-center space-y-2 text-center">
                <div className="p-3 rounded-full bg-primary/5">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-bold capitalize">AI Insight</h3>
                <p className="text-sm text-muted-foreground">Dapatkan rekomendasi harga cerdas berbasis AI untuk optimalisasi laba.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground capitalize">© 2024 Cuan Dashboard. Seluruh Hak Cipta Dilindungi.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link className="text-xs hover:underline underline-offset-4 capitalize" href="#">
            Ketentuan Layanan
          </Link>
          <Link className="text-xs hover:underline underline-offset-4 capitalize" href="#">
            Kebijakan Privasi
          </Link>
        </nav>
      </footer>
    </div>
  );
}
