"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

export interface SchedulerData {
  id?: number
  jumlah: number
  jenis: "pemasukan" | "pengeluaran"
  kategori_id: number
  repeat_type: "daily" | "weekly" | "monthly" | "yearly"
  tanggal_mulai: string
  tanggal_akhir?: string | null
  catatan?: string | null
}

interface AddSchedulerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData?: Partial<SchedulerData> | null
  onSubmit: (payload: SchedulerData, mode: "create" | "edit") => Promise<SchedulerData | void> | SchedulerData | void
}

export default function AddSchedulerDialog({
  open,
  onOpenChange,
  initialData = null,
  onSubmit,
}: AddSchedulerDialogProps) {
  const { toast } = useToast()

  const [jumlah, setJumlah] = useState("")
  const [jenis, setJenis] = useState<"pemasukan" | "pengeluaran">("pemasukan")
  const [repeatType, setRepeatType] = useState<"daily" | "weekly" | "monthly" | "yearly">("monthly")
  const [tanggalMulai, setTanggalMulai] = useState("")
  const [tanggalAkhir, setTanggalAkhir] = useState("")
  const [catatan, setCatatan] = useState("")
  const [kategoriId, setKategoriId] = useState("") // keep empty string for placeholder
  const [kategoriList, setKategoriList] = useState<{ id: number; nama: string; jenis?: string }[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)

  // load kategori ketika dialog terbuka
  useEffect(() => {
    const fetchKategori = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await fetch("http://localhost:8000/api/kategori", {
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        })
        if (!res.ok) throw new Error("Gagal memuat kategori")
        const data = await res.json()
        setKategoriList(data)
        // jika belum ada pilihan set ke first item's id (string)
        if (!kategoriId && data.length > 0) setKategoriId(String(data[0].id))
      } catch (err) {
        toast({
          title: "Gagal memuat kategori",
          description: "Pastikan backend kategori berjalan.",
          variant: "destructive",
        })
      }
    }

    if (open) fetchKategori()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // jika initialData berubah (edit), isi form
  useEffect(() => {
    if (initialData) {
      setJumlah(String(initialData.jumlah ?? ""))
      setJenis((initialData.jenis as any) ?? "pemasukan")
      setRepeatType((initialData.repeat_type as any) ?? "monthly")
      setTanggalMulai(initialData.tanggal_mulai ?? "")
      setTanggalAkhir(initialData.tanggal_akhir ?? "")
      setCatatan(initialData.catatan ?? "")
      setKategoriId(initialData.kategori_id ? String(initialData.kategori_id) : "")
    } else {
      // reset bila create
      setJumlah("")
      setJenis("pemasukan")
      setRepeatType("monthly")
      setTanggalMulai("")
      setTanggalAkhir("")
      setCatatan("")
      // kategoriId tetap (dari fetched default)
    }
  }, [initialData, open])

  const handleSubmit = async () => {
    // simple validation
    if (!jumlah || !tanggalMulai || !kategoriId) {
      toast({
        title: "Form belum lengkap",
        description: "Silakan isi jumlah, kategori, dan tanggal mulai.",
        variant: "destructive",
      })
      return
    }

    const payload: SchedulerData = {
      jumlah: Number(jumlah),
      jenis,
      kategori_id: Number(kategoriId),
      repeat_type: repeatType,
      tanggal_mulai: tanggalMulai,
      tanggal_akhir: tanggalAkhir || null,
      catatan: catatan || null,
    }

    setIsSubmitting(true)
    try {
      const mode: "create" | "edit" = initialData?.id ? "edit" : "create"

      // DELEGATE: biarkan parent melakukan network request agar tidak terjadi duplikasi
      // Parent harus mengembalikan SchedulerData (dengan id) atau void.
      const returned = await onSubmit(payload, mode)

      toast({
        title: "Berhasil",
        description: `Jadwal ${mode === "edit" ? "diperbarui" : "ditambahkan"}.`,
      })

      // close dialog setelah submit sukses
      onOpenChange(false)
    } catch (err: any) {
      toast({
        title: "Gagal",
        description: err?.message || "Terjadi kesalahan",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const title = initialData?.id ? "Edit Scheduler" : "Tambah Scheduler Otomatis"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Jumlah</Label>
            <Input
              type="number"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              placeholder="500000"
            />
          </div>

          <div className="space-y-2">
            <Label>Jenis</Label>
            <Select value={jenis} onValueChange={(v) => setJenis(v as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih jenis" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pemasukan">Pemasukan</SelectItem>
                <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Kategori</Label>
            <Select value={kategoriId} onValueChange={(v) => setKategoriId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {kategoriList.length === 0 ? (
                  // jangan gunakan value="" — gunakan value non-empty dan disabled agar tidak trigger error runtime
                  <SelectItem value="no-category" disabled>
                    Tidak ada kategori
                  </SelectItem>
                ) : (
                  kategoriList.map((kat) => (
                    <SelectItem key={kat.id} value={String(kat.id)}>
                      {kat.nama}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tipe Pengulangan</Label>
            <Select value={repeatType} onValueChange={(v) => setRepeatType(v as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih pengulangan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Harian</SelectItem>
                <SelectItem value="weekly">Mingguan</SelectItem>
                <SelectItem value="monthly">Bulanan</SelectItem>
                <SelectItem value="yearly">Tahunan</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Tanggal Mulai</Label>
            <Input
              type="date"
              value={tanggalMulai}
              onChange={(e) => setTanggalMulai(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Tanggal Akhir (Opsional)</Label>
            <Input
              type="date"
              value={tanggalAkhir}
              onChange={(e) => setTanggalAkhir(e.target.value)}
            />
          </div>

          {tanggalAkhir && (
            <div>
              <Label>Tanggal Akhir</Label>
              <Input
                type="date"
                value={tanggalAkhir}
                readOnly
              />
            </div>
          )}

          <div className="space-y-2">
            <Label>Catatan (Opsional)</Label>
            <Textarea
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Contoh: bayar internet otomatis"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {initialData?.id ? (isSubmitting ? "Menyimpan..." : "Simpan Perubahan") : (isSubmitting ? "Menyimpan..." : "Simpan")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}