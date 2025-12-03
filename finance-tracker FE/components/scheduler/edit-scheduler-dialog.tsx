// ...existing code...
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
  id: number
  jumlah: number
  jenis: "pemasukan" | "pengeluaran"
  kategori_id: number
  repeat_type: "daily" | "weekly" | "monthly" | "yearly"
  tanggal_mulai: string
  tanggal_akhir?: string | null
  catatan?: string | null
}

interface EditSchedulerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialData: SchedulerData
  onSubmit: (payload: SchedulerData) => Promise<void> | void
}

export default function EditSchedulerDialog({
  open,
  onOpenChange,
  initialData,
  onSubmit,
}: EditSchedulerDialogProps) {
  const { toast } = useToast()

  const [jumlah, setJumlah] = useState(initialData.jumlah.toString())
  const [jenis, setJenis] = useState<"pemasukan" | "pengeluaran">(initialData.jenis)
  const [repeatType, setRepeatType] = useState<"daily" | "weekly" | "monthly" | "yearly">(initialData.repeat_type)
  const [tanggalMulai, setTanggalMulai] = useState(initialData.tanggal_mulai)
  const [tanggalAkhir, setTanggalAkhir] = useState(initialData.tanggal_akhir || "")
  const [catatan, setCatatan] = useState(initialData.catatan || "")
  const [kategoriId, setKategoriId] = useState(initialData.kategori_id.toString())
  const [isSubmitting, setIsSubmitting] = useState(false)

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
      id: initialData.id,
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
      await onSubmit(payload)

      toast({
        title: "Berhasil",
        description: "Jadwal berhasil diperbarui.",
      })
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Edit Scheduler</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div>
            <Label>Jumlah</Label>
            <Input
              type="number"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              placeholder="500000"
            />
          </div>

          <div>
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

          <div>
            <Label>Kategori</Label>
            <Select value={kategoriId} onValueChange={(v) => setKategoriId(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {/* Kategori harus di-fetch dari API atau props */}
                {/* Contoh kategori statis */}
                <SelectItem value="1">Kategori 1</SelectItem>
                <SelectItem value="2">Kategori 2</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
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

          <div>
            <Label>Tanggal Mulai</Label>
            <Input
              type="date"
              value={tanggalMulai}
              onChange={(e) => setTanggalMulai(e.target.value)}
            />
          </div>

          <div>
            <Label>Tanggal Akhir (Opsional)</Label>
            <Input
              type="date"
              value={tanggalAkhir}
              onChange={(e) => setTanggalAkhir(e.target.value)}
            />
          </div>

          <div>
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
            {isSubmitting ? "Menyimpan..." : "Simpan Perubahan"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}