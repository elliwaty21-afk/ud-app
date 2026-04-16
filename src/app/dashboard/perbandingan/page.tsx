'use client'

import * as React from "react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Calendar as CalendarIcon, 
  Info, 
  Percent, 
  Save, 
  RotateCcw, 
  Tag, 
  Plus, 
  Trash2,
  Calculator,
  Check,
  ChevronsUpDown,
  Search,
  AlertCircle,
  Lightbulb,
  MoreVertical,
  Pencil,
  FileUp,
} from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { useSubmissions, Submission } from "@/hooks/use-submissions"
import { useSppg } from "@/hooks/use-sppg"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Decimal } from 'decimal.js';
import ExcelJS from "exceljs"

interface ComparisonItem {
  id: string;
  nama: string;
  spesifikasi: string;
  quantity: number;
  satuan: string;
  hargaHet: number;
  hargaSuplier: number;
  isError?: boolean;
  errorFields?: string[];
}

const COMMON_UNITS = [
  "Kg (Kilogram)",
  "g (Gram)",
  "L (Liter)",
  "ml (Mililiter)",
  "m (Meter)",
  "cm (Centimeter)",
  "Pcs (Pieces)",
  "Box",
  "Sak",
  "Lembar",
  "Roll",
  "Unit",
  "Pack",
  "Ekor",
  "Butir"
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const sectionVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

export default function PerbandinganPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { addSubmission } = useSubmissions()
  const { sppgs, isLoaded: sppgLoaded } = useSppg()
  const [date, setDate] = React.useState<Date>()
  const [sppg, setSppg] = React.useState("")
  const [items, setItems] = React.useState<ComparisonItem[]>([])
  
  const [nama, setNama] = React.useState("")
  const [spesifikasi, setSpesifikasi] = React.useState("")
  const [quantity, setQuantity] = React.useState("")
  const [satuan, setSatuan] = React.useState("")
  const [hargaHet, setHargaHet] = React.useState("")
  const [hargaSuplier, setHargaSuplier] = React.useState("")
  const [margin, setMargin] = React.useState("")

  const [selectedItem, setSelectedItem] = React.useState<ComparisonItem | null>(null)
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)

  const [unitSearch, setUnitSearch] = React.useState("")
  const [unitPopoverOpen, setUnitPopoverOpen] = React.useState(false)

  const [errors, setErrors] = React.useState<string[]>([])
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const editingData = localStorage.getItem("cuan-editing-submission")
    if (editingData) {
      try {
        const sub = JSON.parse(editingData) as Submission
        setSppg(sub.sppg)
        setDate(new Date(sub.date))
        setMargin(sub.marginTarget.toString())
        setItems(sub.items)
        localStorage.removeItem("cuan-editing-submission")
      } catch (e) {
        console.error("Gagal memuat data edit", e)
      }
    }
  }, [])

  const filteredUnits = COMMON_UNITS.filter(u => 
    u.toLowerCase().includes(unitSearch.toLowerCase())
  )

  const ErrorMessage = ({ field }: { field: string }) => {
    if (!errors.includes(field)) return null;
    return (
      <motion.div 
        initial={{ opacity: 0, y: -5 }} 
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-1 mt-1 text-[10px] text-destructive font-medium"
      >
        <AlertCircle className="h-3 w-3" />
        Kolom ini wajib diisi
      </motion.div>
    );
  }

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
        const workbook = new ExcelJS.Workbook();
        const buffer = await file.arrayBuffer();
        await workbook.xlsx.load(buffer);

        const worksheet = workbook.getWorksheet("Rangkuman");
        if (!worksheet) {
            toast({ title: "Impor Gagal", description: "Worksheet 'Rangkuman' tidak ditemukan.", variant: "destructive" });
            return;
        }
        
        const marginTargetValue = worksheet.getCell('B5').value;
        if (marginTargetValue) {
            const marginStr = marginTargetValue.toString().replace(/[^0-9.]/g, '');
            const marginNum = parseFloat(marginStr);
            if (!isNaN(marginNum)) {
                setMargin(marginNum.toString());
            }
        }

        const importedItems: ComparisonItem[] = [];
        let rowCount = 0;
        worksheet.eachRow((row, rowNumber) => {
             if (rowNumber > 8) { // Skip header rows, start from data
                const getCellValue = (cell: any) => cell?.toString().trim() || "";
                const getNumericValue = (cell: any) => {
                  const value = parseFloat(cell?.toString().replace(/[^0-9.-]+/g, ""));
                  return isNaN(value) ? null : value;
                };

                const nama = getCellValue(row.getCell(1).value);
                if (!nama) return; // Skip empty rows

                const spesifikasi = getCellValue(row.getCell(2).value);
                const quantity = getNumericValue(row.getCell(3).value);
                const satuan = getCellValue(row.getCell(4).value);
                const hargaHet = getNumericValue(row.getCell(5).value);
                const hargaSuplier = getNumericValue(row.getCell(6).value);

                const errorFields: string[] = [];
                if (!nama) errorFields.push("Nama Bahan");
                if (!spesifikasi) errorFields.push("Spesifikasi");
                if (quantity === null) errorFields.push("Qty");
                if (!satuan) errorFields.push("Satuan");
                if (hargaHet === null) errorFields.push("Harga HET");
                if (hargaSuplier === null) errorFields.push("Harga Suplier");

                const isError = errorFields.length > 0;

                importedItems.push({
                    id: Math.random().toString(36).substring(2, 9),
                    nama: nama,
                    spesifikasi: spesifikasi,
                    quantity: quantity ?? 0,
                    satuan: satuan,
                    hargaHet: hargaHet ?? 0,
                    hargaSuplier: hargaSuplier ?? 0,
                    isError,
                    errorFields
                });
                rowCount++;
            }
        });

        setItems(prevItems => [...prevItems, ...importedItems]);
        toast({ title: "Impor Berhasil", description: `${rowCount} item berhasil ditambahkan ke daftar.` });

    } catch (error) {
        console.error("Gagal impor Excel:", error);
        toast({ title: "Impor Gagal", description: "Terjadi kesalahan saat memproses file Excel.", variant: "destructive" });
    } finally {
      // Reset file input
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
};

  const addItem = () => {
    const newErrors: string[] = []
    if (!nama.trim()) newErrors.push("nama")
    if (!spesifikasi.trim()) newErrors.push("spesifikasi")
    if (!quantity) newErrors.push("quantity")
    if (!satuan) newErrors.push("satuan")
    if (!hargaHet) newErrors.push("hargaHet")
    if (!hargaSuplier) newErrors.push("hargaSuplier")

    setErrors(prev => [...new Set([...prev, ...newErrors])])

    if (newErrors.length > 0) {
      toast({
        title: "Item tidak lengkap",
        description: "Mohon lengkapi seluruh detail bahan makanan.",
        variant: "destructive"
      })
      return;
    }
    
    const newItem: ComparisonItem = {
      id: Math.random().toString(36).substring(2, 9),
      nama,
      spesifikasi,
      quantity: Number(quantity),
      satuan: satuan,
      hargaHet: Number(hargaHet),
      hargaSuplier: Number(hargaSuplier),
    }
    
    setItems([...items, newItem])
    setNama("")
    setSpesifikasi("")
    setQuantity("")
    setSatuan("")
    setHargaHet("")
    setHargaSuplier("")
    setErrors(prev => prev.filter(err => !["nama", "spesifikasi", "quantity", "satuan", "hargaHet", "hargaSuplier"].includes(err)))

    toast({
      title: "Item ditambahkan",
      description: `${nama} telah masuk ke daftar perbandingan.`,
    })
  }

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id))
  }

  const handleEditItem = (item: ComparisonItem) => {
    setNama(item.nama)
    setSpesifikasi(item.spesifikasi)
    setQuantity(item.quantity.toString())
    setSatuan(item.satuan)
    setHargaHet(item.hargaHet.toString())
    setHargaSuplier(item.hargaSuplier.toString())
    removeItem(item.id)
    window.scrollTo({ top: 300, behavior: 'smooth' })
  }

  const handleSaveReport = () => {
    const reportErrors: string[] = []
    if (!sppg) reportErrors.push("sppg")
    if (!date) reportErrors.push("date")
    if (!margin.trim()) reportErrors.push("margin")
    
    setErrors(prev => [...new Set([...prev, ...reportErrors])])

    if (reportErrors.length > 0) {
      toast({ title: "Laporan belum lengkap", description: "Mohon lengkapi detail SPPG, tanggal, dan margin target.", variant: "destructive" })
      return
    }
    if (items.length === 0) {
      toast({ title: "Daftar item kosong", description: "Minimal harus ada satu item bahan dalam laporan.", variant: "destructive" })
      return
    }

    if (items.some(item => item.isError)) {
      toast({ title: "Data tidak valid", description: "Masih ada item yang belum lengkap. Periksa item dengan tanda peringatan.", variant: "destructive" })
      return;
    }

    const targetMarginNum = Number(margin) || 0;
    const targetMarginDecimal = new Decimal(targetMarginNum);

    const hasMarginWarning = items.some(item => {
      if (item.hargaHet <= 0) return true;
      const hHet = new Decimal(item.hargaHet);
      const hSup = new Decimal(item.hargaSuplier);
      const percentMargin = hHet.minus(hSup).dividedBy(hHet).times(100);
      return percentMargin.lessThan(targetMarginDecimal);
    });

    const needsHetChange = items.some(item => {
      return (item.hargaSuplier - item.hargaHet) > 2000;
    });

    const hasWarning = hasMarginWarning || needsHetChange;
    const status = hasWarning ? "Periksa" : "Siap pencairan";

    addSubmission({
      sppg,
      date: format(date!, "yyyy-MM-dd"),
      marginTarget: targetMarginNum,
      items,
      status
    });

    toast({
      title: "Laporan disimpan",
      description: `Laporan ${sppg} telah disimpan dengan status ${status}.`,
    });

    router.push("/dashboard/pengajuan");
  }

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val)
  }

  const targetMarginNum = Number(margin) || 0;

  const openRecommendation = (item: ComparisonItem) => {
    setSelectedItem(item)
    setIsDialogOpen(true)
  }

  const getRecommendation = () => {
    if (!selectedItem) return null;
    const M = new Decimal(targetMarginNum).dividedBy(100);
    const S = new Decimal(selectedItem.hargaSuplier);
    const H = new Decimal(selectedItem.hargaHet);
    
    const recommendedHet = M.lessThan(1) 
      ? S.dividedBy(new Decimal(1).minus(M)).toDecimalPlaces(0, Decimal.ROUND_CEIL) 
      : S.times(1.1);
      
    const recommendedSupplier = H.times(new Decimal(1).minus(M)).toDecimalPlaces(0, Decimal.ROUND_FLOOR);
    
    return { 
      recommendedHet: recommendedHet.toNumber(), 
      recommendedSupplier: recommendedSupplier.toNumber() 
    }
  }

  const recommendations = getRecommendation();

  return (
    <motion.div 
      className="space-y-8 max-w-7xl pb-24 bg-white min-h-screen"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.div variants={sectionVariants} className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-primary tracking-tight">Perbandingan harga HET dan suplier</h1>
          <p className="text-muted-foreground text-sm">Analisis selisih harga eceran tertinggi dengan harga dari pemasok secara akurat.</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 max-w-3xl">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground/80">Nama SPPG</Label>
            <Select onValueChange={(val) => {
              setSppg(val)
              setErrors(prev => prev.filter(err => err !== "sppg"))
            }} value={sppg}>
              <SelectTrigger className={cn(
                "w-full bg-white border-muted-foreground/20 text-muted-foreground h-10 transition-all no-uppercase",
                errors.includes("sppg") && "border-destructive ring-destructive/20 animate-shake"
              )}>
                <SelectValue placeholder="Pilih nama SPPG" />
              </SelectTrigger>
              <SelectContent className="no-uppercase">
                {sppgs.length === 0 ? (
                  <div className="p-4 text-center text-xs text-muted-foreground italic">Belum ada data SPPG. Daftarkan di menu 'Input Data'.</div>
                ) : (
                  sppgs.map(s => (
                    <SelectItem key={s.id} value={s.nama}>{s.nama}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <ErrorMessage field="sppg" />
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground/80">Pilih tanggal</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "w-full justify-start text-left font-normal h-10 border-muted-foreground/20 bg-white transition-all no-uppercase",
                    !date && "text-muted-foreground",
                    errors.includes("date") && "border-destructive ring-destructive/20 animate-shake"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                  {date ? format(date, "PPP", { locale: id }) : <span>Pilih tanggal laporan</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={date} onSelect={(val) => {
                  setDate(val)
                  setErrors(prev => prev.filter(err => err !== "date"))
                }} initialFocus />
              </PopoverContent>
            </Popover>
            <ErrorMessage field="date" />
          </div>
        </div>
      </motion.div>

      <motion.div variants={sectionVariants}>
        <Separator className="bg-muted-foreground/10" />
      </motion.div>

      <motion.div variants={sectionVariants} className="space-y-4 py-2">
        <div className="flex items-center gap-2 text-muted-foreground/70">
          <Percent className="h-4 w-4" />
          <span className="text-xs font-medium">Margin target</span>
        </div>
        <div className="max-w-[240px]">
          <div className="space-y-2">
            <Label className="text-xs font-medium text-muted-foreground/80">Margin yang diinginkan (%)</Label>
            <div className="relative">
              <span className="absolute right-3 top-2.5 text-muted-foreground text-xs">%</span>
              <Input 
                type="number" 
                value={margin}
                onChange={(e) => {
                  setMargin(e.target.value)
                  setErrors(prev => prev.filter(err => err !== "margin"))
                }}
                placeholder="Contoh: 10" 
                className={cn(
                  "pr-8 bg-white border-muted-foreground/20 h-10 transition-all",
                  errors.includes("margin") && "border-destructive ring-destructive/20 animate-shake"
                )} 
              />
            </div>
            <ErrorMessage field="margin" />
          </div>
        </div>
      </motion.div>

      <motion.div variants={sectionVariants}>
        <Separator className="bg-muted-foreground/10" />
      </motion.div>

      <motion.div variants={sectionVariants} className="grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-muted-foreground/70">
            <Tag className="h-4 w-4" />
            <span className="text-xs font-medium">Detail bahan makanan</span>
          </div>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground/80">Nama bahan</Label>
              <Input 
                value={nama} 
                onChange={(e) => {
                  setNama(e.target.value)
                  setErrors(prev => prev.filter(err => err !== "nama"))
                }} 
                placeholder="Contoh: Beras Premium" 
                className={cn("h-10 border-muted-foreground/20 transition-all", errors.includes("nama") && "border-destructive ring-destructive/20 animate-shake")} 
              />
              <ErrorMessage field="nama" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground/80">Spesifikasi</Label>
              <Input 
                value={spesifikasi} 
                onChange={(e) => {
                  setSpesifikasi(e.target.value)
                  setErrors(prev => prev.filter(err => err !== "spesifikasi"))
                }} 
                placeholder="Contoh: Kemasan 5kg / Grade A" 
                className={cn("h-10 border-muted-foreground/20 transition-all", errors.includes("spesifikasi") && "border-destructive ring-destructive/20 animate-shake")} 
              />
              <ErrorMessage field="spesifikasi" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground/80">Quantity</Label>
                <Input 
                  type="number" 
                  value={quantity} 
                  onChange={(e) => {
                    setQuantity(e.target.value)
                    setErrors(prev => prev.filter(err => err !== "quantity"))
                  }} 
                  placeholder="0" 
                  className={cn("h-10 border-muted-foreground/20 transition-all", errors.includes("quantity") && "border-destructive ring-destructive/20 animate-shake")} 
                />
                <ErrorMessage field="quantity" />
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground/80">Satuan</Label>
                <Popover open={unitPopoverOpen} onOpenChange={setUnitPopoverOpen}>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn(
                      "w-full justify-between h-10 border-muted-foreground/20 bg-white font-normal text-muted-foreground transition-all no-uppercase",
                      errors.includes("satuan") && "border-destructive ring-destructive/20 animate-shake"
                    )}>
                      {satuan || "Pilih satuan..."}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-[220px] p-0" align="start">
                    <div className="flex items-center border-b px-3">
                      <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
                      <input
                        className="flex h-10 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground"
                        placeholder="Cari atau ketik satuan..."
                        value={unitSearch}
                        onChange={(e) => {
                          setUnitSearch(e.target.value)
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && unitSearch.trim()) {
                            setSatuan(unitSearch.trim())
                            setErrors(prev => prev.filter(err => err !== "satuan"))
                            setUnitPopoverOpen(false)
                            setUnitSearch("")
                          }
                        }}
                      />
                    </div>
                    <ScrollArea className="h-64 [&>[data-radix-scroll-area-viewport]]:overscroll-contain">
                      <div className="p-1">
                        {unitSearch.trim() && !filteredUnits.some(u => u.toLowerCase() === unitSearch.toLowerCase()) && (
                          <Button
                            variant="ghost"
                            className="w-full justify-start font-normal h-9 text-xs no-uppercase bg-primary/5 mb-1"
                            onClick={() => {
                              setSatuan(unitSearch.trim())
                              setErrors(prev => prev.filter(err => err !== "satuan"))
                              setUnitPopoverOpen(false)
                              setUnitSearch("")
                            }}
                          >
                            <Plus className="mr-2 h-4 w-4 text-primary" />
                            <span className="text-primary font-medium">Gunakan &quot;{unitSearch.trim()}&quot;</span>
                          </Button>
                        )}
                        {filteredUnits.map((unit) => (
                          <Button
                            key={unit}
                            variant="ghost"
                            className="w-full justify-start font-normal h-9 text-xs no-uppercase"
                            onClick={() => {
                              setSatuan(unit)
                              setErrors(prev => prev.filter(err => err !== "satuan"))
                              setUnitPopoverOpen(false)
                              setUnitSearch("")
                            }}
                          >
                            <Check className={cn("mr-2 h-4 w-4", satuan === unit ? "opacity-100" : "opacity-0")} />
                            {unit}
                          </Button>
                        ))}
                        {filteredUnits.length === 0 && !unitSearch.trim() && (
                          <div className="py-6 text-center text-xs text-muted-foreground">
                            Tidak ada satuan ditemukan
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </PopoverContent>
                </Popover>
                <ErrorMessage field="satuan" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2 text-muted-foreground/70">
            <Calculator className="h-4 w-4" />
            <span className="text-xs font-medium">Perbandingan harga</span>
          </div>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground/80">Harga HET (per unit)</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-muted-foreground text-xs">Rp</span>
                <Input 
                  type="number" 
                  value={hargaHet} 
                  onChange={(e) => {
                    setHargaHet(e.target.value)
                    setErrors(prev => prev.filter(err => err !== "hargaHet"))
                  }} 
                  placeholder="Contoh: 75000" 
                  className={cn("pl-9 h-10 border-muted-foreground/20 transition-all", errors.includes("hargaHet") && "border-destructive ring-destructive/20 animate-shake")} 
                />
              </div>
              <ErrorMessage field="hargaHet" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground/80">Harga suplier (per unit)</Label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-muted-foreground text-xs">Rp</span>
                <Input 
                  type="number" 
                  value={hargaSuplier} 
                  onChange={(e) => {
                    setHargaSuplier(e.target.value)
                    setErrors(prev => prev.filter(err => err !== "hargaSuplier"))
                  }} 
                  placeholder="Contoh: 65000" 
                  className={cn("pl-9 h-10 border-muted-foreground/20 transition-all", errors.includes("hargaSuplier") && "border-destructive ring-destructive/20 animate-shake")} 
                />
              </div>
              <ErrorMessage field="hargaSuplier" />
            </div>
            <Button onClick={addItem} className="w-full bg-primary hover:bg-primary/90 text-white gap-2 h-11 mt-2 no-uppercase">
              <Plus className="h-4 w-4" /> Tambah ke daftar
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div variants={sectionVariants}>
        <Separator className="bg-muted-foreground/10" />
      </motion.div>

      <motion.div variants={sectionVariants} className="space-y-4">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-muted-foreground/70">
              <Calculator className="h-4 w-4" />
              <span className="text-xs font-medium">Rincian data perbandingan</span>
            </div>
            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept=".xlsx"/>
            <Button variant="outline" onClick={handleImportClick} className="h-9 text-xs gap-2 no-uppercase">
                <FileUp className="h-3.5 w-3.5" />
                Impor dari Excel
            </Button>
        </div>


        <div className="border border-muted-foreground/10 rounded-lg overflow-hidden">
        <TooltipProvider>
          <Table>
            <TableHeader className="bg-accent/30">
              <TableRow>
                <TableHead className="text-[11px] font-semibold text-muted-foreground">Nama bahan</TableHead>
                <TableHead className="text-[11px] font-semibold text-muted-foreground text-center">Qty/Satuan</TableHead>
                <TableHead className="text-[11px] font-semibold text-muted-foreground text-right">Harga HET</TableHead>
                <TableHead className="text-[11px] font-semibold text-muted-foreground text-right">Total (HET)</TableHead>
                <TableHead className="text-[11px] font-semibold text-muted-foreground text-right">Harga suplier</TableHead>
                <TableHead className="text-[11px] font-semibold text-muted-foreground text-right">Total (Suplier)</TableHead>
                <TableHead className="text-[11px] font-semibold text-muted-foreground text-right">Analisis Margin</TableHead>
                <TableHead className="w-[200px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground text-xs italic">
                    Belum ada data yang ditambahkan. Gunakan formulir di atas atau impor dari Excel untuk memulai.
                  </TableCell>
                </TableRow>
              ) : (
                <AnimatePresence>
                  {items.map((item) => {
                    const hHet = new Decimal(item.hargaHet);
                    const hSup = new Decimal(item.hargaSuplier);
                    const nominalMargin = hHet.minus(hSup);
                    const percentMargin = hHet.greaterThan(0) ? nominalMargin.dividedBy(hHet).times(100) : new Decimal(0);
                    const isWarning = percentMargin.lessThan(new Decimal(targetMarginNum));
                    const needsHetAdjustment = (item.hargaSuplier - item.hargaHet) > 2000;

                    return (
                      <motion.tr key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }} className={cn("border-b hover:bg-accent/20 transition-all", (isWarning || needsHetAdjustment || item.isError) && "bg-destructive/[0.03]")}>
                        <TableCell className="text-xs p-4">
                          <div className="flex items-center gap-2">
                             {item.isError && (
                                <Tooltip>
                                    <TooltipTrigger>
                                        <AlertCircle className="h-4 w-4 text-destructive" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p>Data tidak lengkap: {item.errorFields?.join(', ')}</p>
                                    </TooltipContent>
                                </Tooltip>
                             )}
                            <div className="font-medium">{item.nama}</div>
                          </div>
                          <div className="text-[10px] text-muted-foreground pl-6">{item.spesifikasi}</div>
                          {needsHetAdjustment && (
                            <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9px] font-medium ml-6">
                              <AlertCircle className="h-2.5 w-2.5" />
                              Ajukan perubahan HET ke SPPG
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-center p-4">{item.quantity} {item.satuan}</TableCell>
                        <TableCell className="text-xs text-right font-mono p-4">{formatIDR(item.hargaHet)}</TableCell>
                        <TableCell className="text-xs text-right font-mono font-medium p-4">{formatIDR(item.hargaHet * item.quantity)}</TableCell>
                        <TableCell className="text-xs text-right font-mono p-4">{formatIDR(item.hargaSuplier)}</TableCell>
                        <TableCell className="text-xs text-right font-mono font-medium p-4">{formatIDR(item.hargaSuplier * item.quantity)}</TableCell>
                        <TableCell className="text-xs text-right p-4">
                          <div className={cn("flex flex-col items-end", (isWarning || needsHetAdjustment) ? "text-destructive" : "text-emerald-600")}>
                            <div className="font-bold font-mono flex items-center gap-1">
                              {(isWarning || needsHetAdjustment) && <AlertCircle className="h-3 w-3" />}
                              {percentMargin.toFixed(1)}%
                            </div>
                            <div className="text-[10px] opacity-80">{formatIDR(nominalMargin.toNumber())} / unit</div>
                            {needsHetAdjustment && (
                              <div className="text-[9px] text-amber-700 font-medium mt-0.5">
                                Selisih &gt; Rp 2.000
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right p-4">
                          <div className="flex items-center justify-end gap-2">
                            {(isWarning || needsHetAdjustment) && (
                              <Button variant="outline" size="sm" onClick={() => openRecommendation(item)} className="h-7 rounded-full text-[9px] px-3 border-destructive/30 text-destructive no-uppercase">
                                <Lightbulb className="h-3 w-3" /> Rekomendasi
                              </Button>
                            )}
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground"><MoreVertical className="h-4 w-4" /></Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end" className="w-32 bg-white no-uppercase">
                                <DropdownMenuItem onClick={() => handleEditItem(item)} className="cursor-pointer gap-2 text-xs"><Pencil className="h-3.5 w-3.5" /> Edit</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => removeItem(item.id)} className="cursor-pointer gap-2 text-xs text-destructive"><Trash2 className="h-3.5 w-3.5" /> Hapus</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              )}
            </TableBody>
          </Table>
          </TooltipProvider>
          
          {items.length > 0 && (
            <div className="border-t border-muted-foreground/10 bg-accent/20 p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Total Item</div>
                  <div className="text-lg font-bold text-primary">{items.length} <span className="text-xs font-normal text-muted-foreground">item</span></div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Total Nilai HET</div>
                  <div className="text-lg font-bold text-primary font-mono">
                    {formatIDR(items.reduce((sum, item) => sum + (item.hargaHet * item.quantity), 0))}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Total Nilai Suplier</div>
                  <div className="text-lg font-bold text-primary font-mono">
                    {formatIDR(items.reduce((sum, item) => sum + (item.hargaSuplier * item.quantity), 0))}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Total Margin</div>
                  {(() => {
                    const totalHet = items.reduce((sum, item) => sum + (item.hargaHet * item.quantity), 0);
                    const totalSuplier = items.reduce((sum, item) => sum + (item.hargaSuplier * item.quantity), 0);
                    const totalMargin = totalHet - totalSuplier;
                    const percentMargin = totalHet > 0 ? (totalMargin / totalHet) * 100 : 0;
                    const isPositive = totalMargin >= 0;
                    
                    return (
                      <div className={cn("text-lg font-bold font-mono", isPositive ? "text-emerald-600" : "text-destructive")}>
                        {formatIDR(totalMargin)}
                        <span className={cn("text-xs font-medium ml-2", isPositive ? "text-emerald-600" : "text-destructive")}>
                          ({percentMargin.toFixed(1)}%)
                        </span>
                      </div>
                    );
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      <motion.div variants={sectionVariants} className="pt-8 flex flex-col sm:flex-row items-center gap-4">
        <Button onClick={handleSaveReport} className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white gap-2 h-11 px-8 no-uppercase">
          <Save className="h-4 w-4" /> Simpan laporan
        </Button>
        <Button variant="ghost" onClick={() => { setItems([]); setMargin(""); setDate(undefined); setSppg(""); setErrors([]); }} className="w-full sm:w-auto text-xs text-muted-foreground gap-2 no-uppercase">
          <RotateCcw className="h-3 w-3" /> Reset laporan
        </Button>
      </motion.div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-md bg-white border-muted-foreground/20 no-uppercase max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader className="shrink-0">
            <DialogTitle className="text-lg font-semibold flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-amber-500" /> Rekomendasi harga
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="flex-1 pr-4 -mr-4 [&>[data-radix-scroll-area-viewport]]:overscroll-contain">
            <div className="space-y-6 py-4">
              <div className="p-4 rounded-lg bg-accent/30 space-y-3">
                <div className="text-xs font-semibold text-primary/80">Opsi 1: Menyesuaikan harga HET</div>
                <div className="flex items-center justify-between p-3 bg-white rounded border">
                  <div className="text-[10px] text-muted-foreground">Rekomendasi HET baru:</div>
                  <div className="text-sm font-bold text-primary font-mono">{recommendations ? formatIDR(recommendations.recommendedHet) : "-"}</div>
                </div>
              </div>
              <div className="p-4 rounded-lg bg-emerald-50/50 space-y-3">
                <div className="text-xs font-semibold text-emerald-700">Opsi 2: Target harga suplier</div>
                <div className="flex items-center justify-between p-3 bg-white rounded border border-emerald-100">
                  <div className="text-[10px] text-muted-foreground">Target harga suplier:</div>
                  <div className="text-sm font-bold text-emerald-600 font-mono">{recommendations ? formatIDR(recommendations.recommendedSupplier) : "-"}</div>
                </div>
              </div>
            </div>
          </ScrollArea>
          <div className="flex justify-end pt-4 border-t shrink-0">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="h-9 px-6 text-xs border-muted-foreground/20 no-uppercase">Tutup</Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
