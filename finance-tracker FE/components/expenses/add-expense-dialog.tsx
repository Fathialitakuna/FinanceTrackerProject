"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

interface AddExpenseDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (expense: any) => void
}

export function AddExpenseDialog({ open, onOpenChange, onAdd }: AddExpenseDialogProps) {
  const { toast } = useToast()
  const [categories, setCategories] = useState<{ id: number; nama: string; jenis: string }[]>([])
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    time: new Date().toTimeString().slice(0, 5),
    amount: "",
    description: "",
    category: "",
  })

  // 🔹 Ambil kategori dengan jenis = "pengeluaran"
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await fetch("http://localhost:8000/api/kategori", {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) throw new Error("Gagal memuat kategori")
        const data = await res.json()

        const filtered = data.filter((item: any) => item.jenis === "pengeluaran")

        setCategories(filtered)
        if (filtered.length > 0) {
          setFormData((prev) => ({ ...prev, category: filtered[0].nama }))
        }
      } catch (error) {
        toast({
          title: "Gagal memuat kategori",
          description: "Pastikan server Laravel berjalan dan data kategori tersedia.",
          variant: "destructive",
        })
      }
    }

    if (open) fetchCategories()
  }, [open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Token tidak ditemukan")

      const response = await fetch("http://localhost:8000/api/pengeluaran", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          kategori: formData.category,
          jumlah: formData.amount,
          tanggal: formData.date,
          catatan: formData.description,
        }),

      })

      if (!response.ok) throw new Error("Gagal menambah pengeluaran")
      const data = await response.json()
      onAdd(data.data)

      toast({
        title: "Berhasil!",
        description: "Pengeluaran berhasil ditambahkan",
      })

      setFormData({
        date: new Date().toISOString().split("T")[0],
        time: new Date().toTimeString().slice(0, 5),
        amount: "",
        description: "",
        category: categories.length > 0 ? categories[0].nama : "",
      })

      onOpenChange(false)
    } catch (error: any) {
      toast({
        title: "Gagal",
        description: error.message || "Terjadi kesalahan saat menambah pengeluaran",
        variant: "destructive",
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Tambah Pengeluaran Baru</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* tanggal & waktu */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Tanggal</Label>
              <Input
                id="date"
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Waktu</Label>
              <Input
                id="time"
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>
          </div>

          {/* kategori */}
          <div className="space-y-2">
            <Label htmlFor="category">Kategori</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori pengeluaran" />
              </SelectTrigger>
              <SelectContent>
                {categories.length === 0 ? (
                  <SelectItem value=" ">Tidak ada kategori pengeluaran</SelectItem>
                ) : (
                  categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.nama}>
                      {cat.nama}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {/* jumlah */}
          <div className="space-y-2">
            <Label htmlFor="amount">Jumlah (Rp)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="0"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
              min="0"
            />
          </div>

          {/* keterangan */}
          <div className="space-y-2">
            <Label htmlFor="description">Keterangan</Label>
            <Textarea
              id="description"
              placeholder="Untuk apa pengeluaran ini?"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          {/* tombol */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="flex-1">
              Batal
            </Button>
            <Button type="submit" className="flex-1">
              Simpan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}