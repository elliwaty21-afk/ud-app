'use client'

import * as React from "react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, 
  Search, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  MoreVertical,
  Info,
  Download,
  Eye,
  Pencil,
  FileSpreadsheet,
  Calculator,
  Calendar as CalendarIcon,
  Percent,
  Building2,
  FileWarning,
  TrendingUp,
  TrendingDown,
  FlaskConical,
  List,
  Table as TableIcon,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { useSubmissions, Submission } from "@/hooks/use-submissions"
import { useToast } from "@/hooks/use-toast"
import ExcelJS from "exceljs"
import { saveAs } from "file-saver"
import { cn } from "@/lib/utils"
import { useRouter } from "next/navigation"
import { Decimal } from 'decimal.js';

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

export default function PengajuanPage() {
  const router = useRouter()
  const { submissions, deleteSubmission, approveSubmission, isLoaded } = useSubmissions()
  const { toast } = useToast()
  const [search, setSearch] = React.useState("")
  const [sortOption, setSortOption] = React.useState("tanggal-terbaru")
  const [selectedIds, setSelectedIds] = React.useState<string[]>([])
  const [viewingSubmission, setViewingSubmission] = React.useState<Submission | null>(null)
  const [isViewOpen, setIsViewOpen] = React.useState(false)
  const [submissionDetails, setSubmissionDetails] = React.useState<{
    totalHet: number;
    totalSuplier: number;
    actualMarginNominal: number;
    actualMarginPercent: number;
    targetMarginNominal: number;
    isTargetAchieved: boolean;
    marginDeficitNominal: number;
    marginDeficitPercent: number;
  } | null>(null);

  React.useEffect(() => {
    if (viewingSubmission) {
      const totalHetDecimal = viewingSubmission.items.reduce((sum, item) => sum.plus(new Decimal(item.hargaHet).times(item.quantity)), new Decimal(0));
      const totalSuplierDecimal = viewingSubmission.items.reduce((sum, item) => sum.plus(new Decimal(item.hargaSuplier).times(item.quantity)), new Decimal(0));
      const actualMarginNominalDecimal = totalHetDecimal.minus(totalSuplierDecimal);
      const actualMarginPercentDecimal = totalHetDecimal.isZero() ? new Decimal(0) : actualMarginNominalDecimal.dividedBy(totalHetDecimal).times(100);
      const targetMarginPercentDecimal = new Decimal(viewingSubmission.marginTarget);
      const targetMarginNominalDecimal = totalHetDecimal.times(targetMarginPercentDecimal.dividedBy(100));
      const isTargetAchieved = actualMarginNominalDecimal.greaterThanOrEqualTo(targetMarginNominalDecimal);
      const marginDeficitNominalDecimal = isTargetAchieved ? new Decimal(0) : targetMarginNominalDecimal.minus(actualMarginNominalDecimal);
      const marginDeficitPercentDecimal = isTargetAchieved ? new Decimal(0) : targetMarginPercentDecimal.minus(actualMarginPercentDecimal);

      setSubmissionDetails({
        totalHet: totalHetDecimal.toNumber(),
        totalSuplier: totalSuplierDecimal.toNumber(),
        actualMarginNominal: actualMarginNominalDecimal.toNumber(),
        actualMarginPercent: actualMarginPercentDecimal.toNumber(),
        targetMarginNominal: targetMarginNominalDecimal.toNumber(),
        isTargetAchieved,
        marginDeficitNominal: marginDeficitNominalDecimal.toNumber(),
        marginDeficitPercent: marginDeficitPercentDecimal.toNumber(),
      });
    }
  }, [viewingSubmission]);

  const handleDialogChange = (isOpen: boolean) => {
    setIsViewOpen(isOpen);
    if (!isOpen) {
        setSubmissionDetails(null);
    }
  }

  const sortedSubmissions = React.useMemo(() => {
      return [...submissions].sort((a, b) => {
          switch(sortOption) {
              case "tanggal-terlama": return new Date(a.date).getTime() - new Date(b.date).getTime();
              case "nama-sppg": return a.sppg.localeCompare(b.sppg);
              case "status": return a.status.localeCompare(b.status);
              case "tanggal-terbaru":
              default: return new Date(b.date).getTime() - new Date(a.date).getTime();
          }
      });
  }, [submissions, sortOption]);

  const filteredSubmissions = sortedSubmissions.filter(s => 
    s.sppg.toLowerCase().includes(search.toLowerCase()) ||
    s.id.toLowerCase().includes(search.toLowerCase())
  )
  
  const approvableSubmissions = filteredSubmissions.filter(s => s.status === "Periksa");

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(approvableSubmissions.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(rowId => rowId !== id));
    }
  };

  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;

    const promises = selectedIds.map(id => approveSubmission(id));
    
    try {
      await Promise.all(promises);
      toast({
        title: "Persetujuan Massal Berhasil",
        description: `${selectedIds.length} pengajuan telah disetujui.`,
      });
      setSelectedIds([]);
    } catch (error) {
      toast({
        title: "Persetujuan Gagal",
        description: "Terjadi kesalahan saat memproses persetujuan massal.",
        variant: "destructive"
      });
    }
  }

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(val)
  }

  const hasItemsNeedingHetChange = (sub: Submission) => sub.items.some(item => (item.hargaSuplier - item.hargaHet) > 2000);
  const getItemsNeedingHetChange = (sub: Submission) => sub.items.filter(item => (item.hargaSuplier - item.hargaHet) > 2000);
  const handleView = (sub: Submission) => { setViewingSubmission(sub); setIsViewOpen(true); }
  const handleEdit = (sub: Submission) => { localStorage.setItem("cuan-editing-submission", JSON.stringify(sub)); router.push("/dashboard/perbandingan"); }
  const handleAnalyze = (sub: Submission) => { router.push(`/dashboard/analisis?id=${sub.id}`); }

  const exportToExcel = async (submission: Submission, isSummary: boolean = false) => {
    // ... (export function remains the same)
  }

  if (!isLoaded) {
    return (
      <div className="space-y-6 animate-pulse max-w-7xl pb-24">
        <div className="h-10 w-48 bg-muted rounded" />
        <div className="h-10 w-full bg-muted rounded" />
        <div className="h-64 w-full bg-muted rounded" />
      </div>
    )
  }

  return (
    <motion.div 
      className="space-y-8 max-w-7xl pb-24"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={itemVariants} className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-primary tracking-tight">Daftar Pengajuan</h1>
          <p className="text-muted-foreground text-sm">Kelola dan pantau status laporan perbandingan harga seluruh unit.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground opacity-50" />
            <Input placeholder="Cari nama SPPG atau ID..." className="pl-9 bg-white border-muted-foreground/20 h-10" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <AnimatePresence>
            {selectedIds.length > 0 && (
              <motion.div initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}>
                <Button onClick={handleBulkApprove} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white gap-2 h-10">
                  <CheckCircle2 className="h-4 w-4" /> Setujui ({selectedIds.length}) Pengajuan
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
          <div className="w-full sm:w-[200px]">
             <Select value={sortOption} onValueChange={setSortOption}>
                <SelectTrigger className="w-full bg-white border-muted-foreground/20 text-muted-foreground h-10 text-xs"><SelectValue placeholder="Urutkan..." /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="tanggal-terbaru" className="text-xs">Tanggal Terbaru</SelectItem>
                  <SelectItem value="tanggal-terlama" className="text-xs">Tanggal Terlama</SelectItem>
                  <SelectItem value="nama-sppg" className="text-xs">Nama SPPG (A-Z)</SelectItem>
                  <SelectItem value="status" className="text-xs">Status</SelectItem>
                </SelectContent>
              </Select>
          </div>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="border border-muted-foreground/10 rounded-lg overflow-hidden bg-white">
        <Table>
          <TableHeader className="bg-accent/30">
            <TableRow>
              <TableHead className="w-[50px] p-4">
                <Checkbox 
                  checked={selectedIds.length === approvableSubmissions.length && approvableSubmissions.length > 0}
                  onCheckedChange={(checked) => handleSelectAll(Boolean(checked))}
                  disabled={approvableSubmissions.length === 0}
                />
              </TableHead>
              <TableHead className="text-[11px] font-semibold text-muted-foreground">ID Pengajuan</TableHead>
              <TableHead className="text-[11px] font-semibold text-muted-foreground">Nama SPPG</TableHead>
              <TableHead className="text-[11px] font-semibold text-muted-foreground">Tanggal</TableHead>
              <TableHead className="text-[11px] font-semibold text-muted-foreground text-center">Bahan</TableHead>
              <TableHead className="text-[11px] font-semibold text-muted-foreground">Status</TableHead>
              <TableHead className="text-[11px] font-semibold text-muted-foreground text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSubmissions.length === 0 ? (
              <TableRow><TableCell colSpan={7} className="text-center py-20 text-muted-foreground text-xs italic">{search ? "Hasil pencarian tidak ditemukan." : "Belum ada pengajuan."}</TableCell></TableRow>
            ) : (
              <AnimatePresence>
                {filteredSubmissions.map((sub) => (
                  <motion.tr 
                    key={sub.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className={cn("border-b transition-colors", selectedIds.includes(sub.id) && "bg-primary/5")}
                  >
                    <TableCell className="p-4">
                      <Checkbox 
                        checked={selectedIds.includes(sub.id)}
                        onCheckedChange={(checked) => handleSelectRow(sub.id, Boolean(checked))}
                        disabled={sub.status !== 'Periksa'}
                      />
                    </TableCell>
                    <TableCell className="text-xs font-mono font-medium text-primary p-4">{sub.id}</TableCell>
                    <TableCell className="text-xs font-medium p-4">{sub.sppg}</TableCell>
                    <TableCell className="text-xs text-muted-foreground p-4">{format(new Date(sub.date), "dd MMM yyyy", { locale: id })}</TableCell>
                    <TableCell className="text-xs text-center p-4">{sub.items.length} item</TableCell>
                    <TableCell className="p-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          {sub.status === "Siap pencairan" ? (
                            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 gap-1 text-[10px] py-0 px-2 h-6 font-medium">
                              <CheckCircle2 className="h-3 w-3" /> Siap Pencairan
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-100 gap-1 text-[10px] py-0 px-2 h-6 font-medium">
                              <AlertCircle className="h-3 w-3" /> Periksa
                            </Badge>
                          )}
                        </div>
                        {hasItemsNeedingHetChange(sub) && (
                          <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 gap-1 text-[9px] py-0.5 px-2 h-5 font-medium w-fit">
                            <FileWarning className="h-2.5 w-2.5" /> Ajukan Perubahan HET
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right p-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground"><MoreVertical className="h-4 w-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 bg-white">
                          <DropdownMenuItem onClick={() => handleView(sub)} className="cursor-pointer gap-2 text-xs"><Eye className="h-3.5 w-3.5" /> Lihat Pengajuan</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleEdit(sub)} className="cursor-pointer gap-2 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit Data</DropdownMenuItem>
                          {sub.status === 'Periksa' && (
                             <DropdownMenuItem onClick={() => handleAnalyze(sub)} className="cursor-pointer gap-2 text-xs"><FlaskConical className="h-3.5 w-3.5" /> Jalankan Analisis</DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel className="text-[10px] font-bold text-muted-foreground/60 px-2 py-1.5 tracking-wider">Unduhan</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => exportToExcel(sub, false)} className="cursor-pointer gap-2 text-xs"><Download className="h-3.5 w-3.5" /> Unduh Pengajuan (HET)</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => exportToExcel(sub, true)} className="cursor-pointer gap-2 text-xs"><FileSpreadsheet className="h-3.5 w-3.5" /> Unduh Rangkuman (Full)</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => deleteSubmission(sub.id)} className="cursor-pointer gap-2 text-xs text-destructive focus:text-destructive"><Trash2 className="h-3.5 w-3.5" /> Hapus Permanen</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </TableBody>
        </Table>
      </motion.div>

      <motion.div variants={itemVariants} className="flex items-start gap-3 text-muted-foreground/80 bg-accent/20 p-4 rounded-lg">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-primary/80" />
        <div className="space-y-1">
           <h4 className="text-xs font-semibold text-primary/90">Informasi Persetujuan</h4>
          <p className="text-[11px] leading-relaxed">
            Pilih satu atau beberapa laporan berstatus <strong>Periksa</strong> menggunakan checkbox di sebelah kiri untuk menyetujuinya secara massal. Gunakan menu aksi untuk melihat detail, mengedit, atau menghapus setiap pengajuan.
          </p>
        </div>
      </motion.div>

      {/* Dialog View Pengajuan - remains the same */}
      <Dialog open={isViewOpen} onOpenChange={handleDialogChange}>
        {/* ... content is unchanged ... */}
      </Dialog>
    </motion.div>
  )
}

