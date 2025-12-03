"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import axios from "axios"
import { toast } from "react-hot-toast"

interface EditCategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: { id: number; name: string; type: string }
  onCategoryUpdated?: () => void
}

export default function EditCategoryDialog({
  open,
  onOpenChange,
  category,
  onCategoryUpdated,
}: EditCategoryDialogProps) {
  const [nama, setNama] = useState("")
  const [jenis, setJenis] = useState<"pemasukan" | "pengeluaran">("pengeluaran")
  const [loading, setLoading] = useState(false)

  // 🧠 Saat dialog dibuka, isi field dengan data kategori yang dipilih
  useEffect(() => {
    if (category) {
      setNama(category.name)
      setJenis(category.type as "pemasukan" | "pengeluaran")
    }
  }, [category])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nama.trim()) {
      toast.error("Nama kategori tidak boleh kosong")
      return
    }

    try {
      setLoading(true)
      const token = localStorage.getItem("token")
      if (!token) {
        toast.error("Token autentikasi tidak ditemukan. Silakan login kembali.")
        return
      }

      // 📨 Kirim PUT request ke Laravel API
      await axios.put(
        `http://localhost:8000/api/kategori/${category.id}`,
        {
          nama: nama,
          jenis: jenis,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      )

      toast.success("Kategori berhasil diperbarui")
      onCategoryUpdated?.() // 🔄 Refresh tabel di parent
      onOpenChange(false) // 🚪 Tutup dialog
    } catch (error: any) {
      console.error("Error memperbarui kategori:", error)
      if (error.response?.status === 422) {
        toast.error("Input tidak valid, periksa kembali")
      } else if (error.response?.status === 401) {
        toast.error("Tidak diizinkan. Silakan login ulang.")
      } else {
        toast.error("Gagal memperbarui kategori")
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Kategori</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-2">
            <div>
              <Label htmlFor="nama">Nama Kategori</Label>
              <Input
                id="nama"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Transportasi, Gaji..."
                disabled={loading}
              />
            </div>

            <div>
              <Label htmlFor="jenis">Jenis Kategori</Label>
              <Select
                value={jenis}
                onValueChange={(value: "pemasukan" | "pengeluaran") =>
                  setJenis(value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jenis" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pemasukan">Pemasukan</SelectItem>
                  <SelectItem value="pengeluaran">Pengeluaran</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
