"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { 
  Plus, 
  Search, 
  Trash2, 
  Building2, 
  User, 
  Users, 
  MoreVertical,
  MapPin,
  ClipboardList,
  AlertCircle,
  Fingerprint
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useSppg } from "@/hooks/use-sppg"
import { useToast } from "@/hooks/use-toast"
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

export default function InputPage() {
  const { sppgs, addSppg, deleteSppg, isLoaded } = useSppg()
  const { toast } = useToast()
  const [search, setSearch] = React.useState("")
  const [isDialogOpen, setIsDialogOpen] = React.useState(false)

  const [nama, setNama] = React.useState("")
  const [alamat, setAlamat] = React.useState("")
  const [kepala, setKepala] = React.useState("")
  const [akuntan, setAkuntan] = React.useState("")
  const [ahliGizi, setAhliGizi] = React.useState("")
  const [asisten, setAsisten] = React.useState("")

  const [errors, setErrors] = React.useState<string[]>([])

  const generateId = (text: string) => {
    return text
      .toLowerCase()
      .replace(/^sppg\s+/i, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '');
  };

  const generatedId = React.useMemo(() => generateId(nama), [nama]);

  const filteredSppgs = sppgs.filter(s => 
    s.nama.toLowerCase().includes(search.toLowerCase())
  )

  const handleSave = () => {
    const newErrors = []
    if (!nama.trim()) newErrors.push("nama")
    if (!alamat.trim()) newErrors.push("alamat")
    if (!kepala.trim()) newErrors.push("kepala")
    if (!akuntan.trim()) newErrors.push("akuntan")
    if (!ahliGizi.trim()) newErrors.push("ahliGizi")
    if (!asisten.trim()) newErrors.push("asisten")

    setErrors(newErrors)

    if (newErrors.length > 0) {
      toast({
        title: "Data tidak lengkap",
        description: "Mohon lengkapi seluruh informasi SPPG yang ditandai.",
        variant: "destructive"
      })
      return
    }

    addSppg({
      id: generatedId || `sppg-${Math.random().toString(36).substring(2, 7)}`,
      nama,
      alamat,
      kepala,
      akuntan,
      ahliGizi,
      asistenLapangan: asisten
    })

    toast({
      title: "SPPG Berhasil disimpan",
      description: `Data SPPG ${nama} telah ditambahkan ke sistem.`,
    })

    setNama("")
    setAlamat("")
    setKepala("")
    setAkuntan("")
    setAhliGizi("")
    setAsisten("")
    setErrors([])
    setIsDialogOpen(false)
  }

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
            <h1 className="text-2xl font-semibold text-primary tracking-tight">Data master SPPG</h1>
            <p className="text-muted-foreground text-sm">Kelola informasi Satuan Pelayanan Pemenuhan Gizi (SPPG).</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open)
            if (!open) setErrors([])
          }}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-10 px-6 no-uppercase">
                <Plus className="h-4 w-4" /> Tambah SPPG
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-4xl bg-white border-muted-foreground/20 no-uppercase max-h-[85vh] flex flex-col p-0">
              <DialogHeader className="p-6 pb-4 shrink-0">
                <DialogTitle className="text-lg font-semibold flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-primary" /> Tambah data SPPG baru
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Lengkapi seluruh informasi Satuan Pelayanan Pemenuhan Gizi di bawah ini.
                </DialogDescription>
              </DialogHeader>

              <ScrollArea className="flex-1 px-6 overflow-y-auto [&>[data-radix-scroll-area-viewport]]:overscroll-contain [&>[data-radix-scroll-area-viewport]]:scroll-smooth">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground/60 tracking-wider">
                      <ClipboardList className="h-3.5 w-3.5" /> Detail SPPG
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">Nama SPPG</Label>
                      <Input 
                        placeholder="Contoh: SPPG Pangaribuan Sejahtera" 
                        className={cn(
                          "bg-white border-muted-foreground/20 h-10 transition-all",
                          errors.includes("nama") && "border-destructive ring-2 ring-inset ring-destructive/20 animate-shake"
                        )}
                        value={nama}
                        onChange={(e) => {
                          setNama(e.target.value)
                          setErrors(prev => prev.filter(err => err !== "nama"))
                        }}
                      />
                      <ErrorMessage field="nama" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">ID SPPG (Otomatis)</Label>
                      <div className="relative">
                        <Fingerprint className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground opacity-30" />
                        <Input 
                          value={generatedId}
                          disabled
                          placeholder="ID akan terisi otomatis..."
                          className="bg-accent/50 border-muted-foreground/10 h-10 pl-9 font-mono text-[10px] text-primary"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">Alamat SPPG</Label>
                      <Input 
                        placeholder="Contoh: Jl. Merdeka No. 12" 
                        className={cn(
                          "bg-white border-muted-foreground/20 h-10 transition-all",
                          errors.includes("alamat") && "border-destructive ring-2 ring-inset ring-destructive/20 animate-shake"
                        )}
                        value={alamat}
                        onChange={(e) => {
                          setAlamat(e.target.value)
                          setErrors(prev => prev.filter(err => err !== "alamat"))
                        }}
                      />
                      <ErrorMessage field="alamat" />
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-muted-foreground/60 tracking-wider">
                      <Users className="h-3.5 w-3.5" /> Personalia
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">Nama Ka. SPPG</Label>
                      <Input 
                        placeholder="Nama Kepala SPPG" 
                        className={cn(
                          "bg-white border-muted-foreground/20 h-10 transition-all",
                          errors.includes("kepala") && "border-destructive ring-2 ring-inset ring-destructive/20 animate-shake"
                        )}
                        value={kepala}
                        onChange={(e) => {
                          setKepala(e.target.value)
                          setErrors(prev => prev.filter(err => err !== "kepala"))
                        }}
                      />
                      <ErrorMessage field="kepala" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">Nama Akuntan</Label>
                      <Input 
                        placeholder="Nama Akuntan" 
                        className={cn(
                          "bg-white border-muted-foreground/20 h-10 transition-all",
                          errors.includes("akuntan") && "border-destructive ring-2 ring-inset ring-destructive/20 animate-shake"
                        )}
                        value={akuntan}
                        onChange={(e) => {
                          setAkuntan(e.target.value)
                          setErrors(prev => prev.filter(err => err !== "akuntan"))
                        }}
                      />
                      <ErrorMessage field="akuntan" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">Nama Ahli Gizi</Label>
                      <Input 
                        placeholder="Nama Ahli Gizi" 
                        className={cn(
                          "bg-white border-muted-foreground/20 h-10 transition-all",
                          errors.includes("ahliGizi") && "border-destructive ring-2 ring-inset ring-destructive/20 animate-shake"
                        )}
                        value={ahliGizi}
                        onChange={(e) => {
                          setAhliGizi(e.target.value)
                          setErrors(prev => prev.filter(err => err !== "ahliGizi"))
                        }}
                      />
                      <ErrorMessage field="ahliGizi" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-xs font-medium text-muted-foreground/80">Nama Asisten Lapangan</Label>
                      <Input 
                        placeholder="Nama Asisten Lapangan" 
                        className={cn(
                          "bg-white border-muted-foreground/20 h-10 transition-all",
                          errors.includes("asisten") && "border-destructive ring-2 ring-inset ring-destructive/20 animate-shake"
                        )}
                        value={asisten}
                        onChange={(e) => {
                          setAsisten(e.target.value)
                          setErrors(prev => prev.filter(err => err !== "asisten"))
                        }}
                      />
                      <ErrorMessage field="asisten" />
                    </div>
                  </div>
                </div>
              </ScrollArea>

              <DialogFooter className="p-6 pt-4 border-t shrink-0">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="h-10 px-6">Batal</Button>
                <Button onClick={handleSave} className="h-10 px-8 bg-primary text-white">Simpan data</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground opacity-50" />
          <Input 
            placeholder="Cari nama SPPG..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader className="bg-accent/30">
            <TableRow>
              <TableHead>ID SPPG</TableHead>
              <TableHead>Nama SPPG</TableHead>
              <TableHead>Alamat</TableHead>
              <TableHead>Kepala SPPG</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSppgs.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-20 text-muted-foreground text-sm italic">
                  {search ? "Hasil pencarian tidak ditemukan." : "Belum ada data SPPG yang disimpan."}
                </TableCell>
              </TableRow>
            ) : (
              <AnimatePresence>
                {filteredSppgs.map((s) => (
                  <motion.tr 
                    key={s.id} 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b hover:bg-accent/20 transition-colors"
                  >
                    <TableCell className="font-mono text-xs text-primary/60 font-medium p-4">
                      {s.id}
                    </TableCell>
                    <TableCell className="font-medium text-sm p-4">
                      {s.nama}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm p-4">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 opacity-40" />
                        {s.alamat || "-"}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium text-sm p-4">
                      <div className="flex items-center gap-1.5">
                        <User className="h-4 w-4 opacity-40" />
                        {s.kepala}
                      </div>
                    </TableCell>
                    <TableCell className="text-right p-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40 bg-white">
                          <DropdownMenuItem onClick={() => {
                            setNama(s.nama)
                            setAlamat(s.alamat)
                            setKepala(s.kepala)
                            setAkuntan(s.akuntan)
                            setAhliGizi(s.ahliGizi)
                            setAsisten(s.asistenLapangan)
                            deleteSppg(s.id)
                            setIsDialogOpen(true)
                          }} className="cursor-pointer gap-2">
                            Edit data
                          </DropdownMenuItem>
                          <DropdownMenuItem 
                            onClick={() => deleteSppg(s.id)}
                            className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Hapus data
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
    </motion.div>
  )
}
