"use client"

import * as React from "react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { motion, AnimatePresence } from "framer-motion"
import { 
  FileText, 
  Search, 
  CheckCircle2, 
  MoreVertical,
  Info,
  Download,
  Eye,
  Banknote,
  FileSpreadsheet,
  Calculator,
  Calendar as CalendarIcon,
  Percent,
  Building2,
  Check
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSubmissions, Submission } from "@/hooks/use-submissions"
import { useToast } from "@/hooks/use-toast"
import ExcelJS from "exceljs"
import { saveAs } from "file-saver"
import { cn } from "@/lib/utils"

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

export default function PencairanPage() {
  const { submissions, updateSubmissionStatus, isLoaded } = useSubmissions()
  const { toast } = useToast()
  const [search, setSearch] = React.useState("")
  const [viewingSubmission, setViewingSubmission] = React.useState<Submission | null>(null)
  const [isViewOpen, setIsViewOpen] = React.useState(false)
  const [processId, setProcessId] = React.useState<string | null>(null)

  const filteredSubmissions = submissions.filter(s => 
    s.status === "Siap pencairan" &&
    (s.sppg.toLowerCase().includes(search.toLowerCase()) || s.id.toLowerCase().includes(search.toLowerCase()))
  )

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)
  }

  const handleView = (sub: Submission) => {
    setViewingSubmission(sub)
    setIsViewOpen(true)
  }

  const handleProcessDisbursement = async () => {
    if (!processId) return;
    try {
      await updateSubmissionStatus(processId, "Dicairkan")
      toast({
        title: "Pencairan berhasil",
        description: `Pengajuan ${processId} telah ditandai sebagai Dicairkan.`,
      })
      setProcessId(null)
    } catch (err) {
      toast({
        title: "Pencairan gagal",
        description: "Terjadi kesalahan saat memproses status.",
        variant: "destructive"
      })
    }
  }

  const exportToExcel = async (submission: Submission, isSummary: boolean = false) => {
    try {
      const workbook = new ExcelJS.Workbook()
      const worksheetName = isSummary ? "Rangkuman" : "Detail Pengajuan"
      const worksheet = workbook.addWorksheet(worksheetName)

      // Set column widths based on content type
      if (isSummary) {
        worksheet.columns = [
          { width: 25 }, { width: 20 }, { width: 10 }, { width: 12 }, 
          { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 },
          { width: 12 }, { width: 15 }
        ]
      } else {
        worksheet.columns = [
          { width: 25 }, { width: 20 }, { width: 10 }, { width: 12 }, 
          { width: 15 }, { width: 15 }
        ]
      }

      // Title
      const maxCol = isSummary ? "J" : "F"
      worksheet.mergeCells(`A1:${maxCol}1`)
      const titleCell = worksheet.getCell("A1")
      titleCell.value = isSummary 
        ? `RANGKUMAN PERBANDINGAN HARGA - ${submission.sppg}`
        : `DATA PENGAJUAN LOGISTIK - ${submission.sppg}`
      titleCell.font = { bold: true, size: 14 }
      titleCell.alignment = { horizontal: "center" }

      worksheet.addRow([])
      worksheet.addRow(["ID Pengajuan", submission.id])
      worksheet.addRow(["Tanggal Laporan", format(new Date(submission.date), "dd MMMM yyyy", { locale: id })])
      worksheet.addRow(["Margin Target", `${submission.marginTarget}%`])
      worksheet.addRow(["Status", "Siap dicairkan"])
      worksheet.addRow([])

      if (isSummary) {
        // SUMMARY: Full comparison data
        const headerRow = worksheet.addRow([
          "Nama Bahan", 
          "Spesifikasi", 
          "Qty", 
          "Satuan", 
          "Harga HET", 
          "Harga Suplier", 
          "Total HET", 
          "Total Suplier", 
          "Margin (%)", 
          "Selisih"
        ])
        
        headerRow.eachCell(cell => {
          cell.font = { bold: true }
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE9ECEF' } }
          cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} }
        })

        submission.items.forEach(item => {
          const totalHet = item.hargaHet * item.quantity
          const totalSup = item.hargaSuplier * item.quantity
          const marginPercent = item.hargaHet > 0 ? ((item.hargaHet - item.hargaSuplier) / item.hargaHet) * 100 : 0
          
          worksheet.addRow([
            item.nama,
            item.spesifikasi,
            item.quantity,
            item.satuan,
            item.hargaHet,
            item.hargaSuplier,
            totalHet,
            totalSup,
            `${marginPercent.toFixed(1)}%`,
            totalHet - totalSup
          ])
        })
      } else {
        // DETAIL: Data without supplier prices
        const headerRow = worksheet.addRow([
          "Nama Bahan", 
          "Spesifikasi", 
          "Qty", 
          "Satuan", 
          "Harga HET", 
          "Total HET"
        ])

        headerRow.eachCell(cell => {
          cell.font = { bold: true }
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE9ECEF' } }
          cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} }
        })

        submission.items.forEach(item => {
          worksheet.addRow([
            item.nama,
            item.spesifikasi,
            item.quantity,
            item.satuan,
            item.hargaHet,
            item.hargaHet * item.quantity
          ])
        })
      }

      // Add simple borders to all data rows
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber > 7) {
          row.eachCell(cell => {
            cell.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} }
          })
        }
      })

      const fileName = isSummary ? `Rangkuman_${submission.id}` : `Detail_Pengajuan_${submission.id}`
      const buffer = await workbook.xlsx.writeBuffer()
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })
      saveAs(blob, `${fileName}.xlsx`)

      toast({
        title: "Export berhasil",
        description: `File ${fileName}.xlsx telah diunduh.`,
      })
    } catch (error) {
      toast({
        title: "Export gagal",
        description: "Terjadi kesalahan saat membuat file Excel.",
        variant: "destructive"
      })
    }
  }

  if (!isLoaded) {
    return (
      <div className="space-y-6 animate-pulse p-4">
        <div className="h-10 w-48 bg-muted rounded" />
        <div className="h-64 w-full bg-muted rounded" />
      </div>
    )
  }

  return (
    <motion.div 
      className="space-y-8 max-w-7xl pb-24 bg-white min-h-screen"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={itemVariants} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold text-primary tracking-tight">Daftar pencairan</h1>
            <p className="text-muted-foreground text-sm">Kelola proses pencairan dana untuk pengajuan yang telah disetujui.</p>
          </div>
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-100 px-3 py-1 text-xs gap-1.5 font-medium whitespace-nowrap">
            <Banknote className="h-4 w-4" />
            {filteredSubmissions.length} Data Menunggu Pencairan
          </Badge>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground opacity-50" />
          <Input 
            placeholder="Cari nama SPPG atau ID..." 
            className="pl-9 bg-white border-muted-foreground/20 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="border border-muted-foreground/10 rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-accent/30">
            <TableRow>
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
              <TableRow>
                <TableCell colSpan={6} className="text-center py-20 text-muted-foreground text-xs italic">
                  {search ? "Hasil pencarian tidak ditemukan." : "Sudah bersih! Belum ada data menunggu pencairan."}
                </TableCell>
              </TableRow>
            ) : (
              <AnimatePresence>
                {filteredSubmissions.map((sub) => (
                  <motion.tr 
                    key={sub.id} 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b hover:bg-accent/20 transition-colors"
                  >
                    <TableCell className="text-xs font-mono font-medium text-primary p-4">
                      {sub.id}
                    </TableCell>
                    <TableCell className="text-xs font-medium p-4">
                      {sub.sppg}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground p-4">
                      {format(new Date(sub.date), "dd MMM yyyy", { locale: id })}
                    </TableCell>
                    <TableCell className="text-xs text-center p-4">
                      {sub.items.length} item
                    </TableCell>
                    <TableCell className="p-4">
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 gap-1 text-[10px] py-0 px-2 h-6 no-uppercase font-medium">
                        <CheckCircle2 className="h-3 w-3" /> Siap pencairan
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right p-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-56 bg-white no-uppercase">
                          <DropdownMenuLabel className="text-[10px] font-bold text-muted-foreground/60 px-2 py-1.5 uppercase tracking-wider">Aksi Pencairan</DropdownMenuLabel>
                          <DropdownMenuItem 
                            onClick={() => setProcessId(sub.id)}
                            className="cursor-pointer gap-2 text-xs font-medium text-emerald-700 focus:text-emerald-800 focus:bg-emerald-50"
                          >
                            <Banknote className="h-3.5 w-3.5" /> Tandai Telah Dicairkan
                          </DropdownMenuItem>
                          
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel className="text-[10px] font-bold text-muted-foreground/60 px-2 py-1.5 uppercase tracking-wider">Navigasi</DropdownMenuLabel>

                          <DropdownMenuItem 
                            onClick={() => handleView(sub)}
                            className="cursor-pointer gap-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" /> Lihat Rincian Pencairan
                          </DropdownMenuItem>
                          
                          <DropdownMenuSeparator />
                          
                          <DropdownMenuLabel className="text-[10px] font-bold text-muted-foreground/60 px-2 py-1.5 uppercase tracking-wider">Unduhan</DropdownMenuLabel>
                          <DropdownMenuItem 
                            onClick={() => exportToExcel(sub, false)}
                            className="cursor-pointer gap-2 text-xs"
                          >
                            <Download className="h-3.5 w-3.5" /> Download Dokumen (HET)
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => exportToExcel(sub, true)}
                            className="cursor-pointer gap-2 text-xs"
                          >
                            <FileSpreadsheet className="h-3.5 w-3.5" /> Download Rangkuman Lengkap
                          </DropdownMenuItem>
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

      <motion.div variants={itemVariants} className="flex items-start gap-2 text-[10px] text-muted-foreground/60 bg-accent/20 p-4 rounded-lg">
        <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p>
            Halaman ini khusus menampilkan pengajuan yang telah memenuhi syarat otomatis dari sistem perbandingan (berstatus <strong>Siap pencairan</strong>).
          </p>
          <p>
            Pastikan dana telah resmi ditransfer atau ditarik sebelum Anda mengklik "Tandai Telah Dicairkan", karena aksi tersebut akan menghapus data ini dari daftar penyelesaian.
          </p>
        </div>
      </motion.div>

      {/* Dialog View Pengajuan */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent className="sm:max-w-5xl bg-white border-muted-foreground/20 no-uppercase max-h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-2">
            <div className="flex items-center justify-between pr-8">
              <div className="space-y-1">
                <DialogTitle className="text-xl font-bold text-primary flex items-center gap-2">
                  <Banknote className="h-5 w-5" /> Rincian Pencairan: {viewingSubmission?.id}
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Ringkasan nominal pencairan dana untuk unit SPPG terkait.
                </DialogDescription>
              </div>
              <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-100 gap-1 text-[10px] no-uppercase h-7 font-medium">
                <CheckCircle2 className="h-3 w-3" /> Siap pencairan
              </Badge>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 px-6 overflow-y-auto [&>[data-radix-scroll-area-viewport]]:overscroll-contain [&>[data-radix-scroll-area-viewport]]:scroll-smooth">
            <div className="space-y-8 py-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-1.5 p-4 rounded-lg bg-accent/30 border border-muted-foreground/10">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    <Building2 className="h-3 w-3" /> Nama SPPG
                  </div>
                  <div className="text-sm font-semibold text-primary">{viewingSubmission?.sppg}</div>
                </div>
                <div className="space-y-1.5 p-4 rounded-lg bg-accent/30 border border-muted-foreground/10">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    <CalendarIcon className="h-3 w-3" /> Tanggal Laporan
                  </div>
                  <div className="text-sm font-semibold text-primary">
                    {viewingSubmission?.date ? format(new Date(viewingSubmission.date), "dd MMMM yyyy", { locale: id }) : "-"}
                  </div>
                </div>
                <div className="space-y-1.5 p-4 rounded-lg bg-emerald-50 border border-emerald-100">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
                    <Banknote className="h-3 w-3" /> Total Estimasi Pencairan
                  </div>
                  <div className="text-lg font-bold text-emerald-700">
                    {formatIDR(viewingSubmission?.items.reduce((acc, item) => acc + (item.hargaSuplier * item.quantity), 0) || 0)}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                  <Calculator className="h-4 w-4" /> Rincian Item Bahan
                </div>
                
                <div className="border border-muted-foreground/10 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader className="bg-accent/30">
                      <TableRow>
                        <TableHead className="text-[10px] font-semibold text-muted-foreground">Bahan & Spek</TableHead>
                        <TableHead className="text-[10px] font-semibold text-muted-foreground text-center">Qty</TableHead>
                        <TableHead className="text-[10px] font-semibold text-muted-foreground text-right">Harga Satuan (Sup)</TableHead>
                        <TableHead className="text-[10px] font-semibold text-muted-foreground text-right">Total Sup (Dibayarkan)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewingSubmission?.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="text-xs p-4">
                            <div className="font-medium">{item.nama}</div>
                            <div className="text-[10px] text-muted-foreground">{item.spesifikasi}</div>
                          </TableCell>
                          <TableCell className="text-xs text-center p-4">{item.quantity} {item.satuan}</TableCell>
                          <TableCell className="text-xs text-right font-mono p-4">{formatIDR(item.hargaSuplier)}</TableCell>
                          <TableCell className="text-xs text-right font-mono font-bold p-4 text-emerald-700">{formatIDR(item.hargaSuplier * item.quantity)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                    <TableFooter className="bg-emerald-50/50 font-medium border-t border-emerald-100">
                      <TableRow>
                        <TableCell colSpan={3} className="text-[11px] text-emerald-800 font-bold p-4 text-right">TOTAL PENCAIRAN</TableCell>
                        <TableCell className="text-sm text-right font-mono font-bold p-4 text-emerald-700">
                          {formatIDR(viewingSubmission?.items.reduce((acc, item) => acc + (item.hargaSuplier * item.quantity), 0) || 0)}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  </Table>
                </div>
              </div>
            </div>
          </ScrollArea>

          <div className="p-6 border-t flex justify-end gap-3 bg-muted/20">
            <Button variant="outline" onClick={() => setIsViewOpen(false)} className="h-9 px-6 border-muted-foreground/20 text-xs">
              Tutup Rincian
            </Button>
            <Button 
              onClick={() => {
                if (viewingSubmission) exportToExcel(viewingSubmission, true);
              }}
              variant="outline"
              className="h-9 px-6 bg-white text-xs gap-2"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" /> Download Bukti (Excel)
            </Button>
            <Button 
              onClick={() => {
                setIsViewOpen(false)
                setProcessId(viewingSubmission?.id || null)
              }}
              className="h-9 px-6 bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-2"
            >
              <Check className="h-3.5 w-3.5" /> Tandai Dicairkan
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={!!processId} onOpenChange={() => setProcessId(null)}>
        <AlertDialogContent className="no-uppercase">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg">Konfirmasi Pencairan Dana</AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              Tindakan ini akan menandai pengajuan <strong>{processId}</strong> sebagai telah dicairkan dan memindahkannya dari daftar ini ke riwayat terselesaikan. Lanjutkan?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="h-9 text-xs">Batal</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleProcessDisbursement}
              className="h-9 bg-emerald-600 hover:bg-emerald-700 text-xs gap-2"
            >
              <Check className="h-3.5 w-3.5" /> Ya, Tandai Dicairkan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  )
}
