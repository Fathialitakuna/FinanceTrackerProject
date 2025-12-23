"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Income } from "./income-table"; // atau path yang sesuai

interface EditIncomeDialogProps {
  open: boolean
  onClose: () => void;
  onOpenChange: (open: boolean) => void
  income: any | null
  onUpdate: (updated: any) => void
}

export function EditIncomeDialog({ open, onOpenChange, income, onUpdate }: EditIncomeDialogProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    date: "",
    amount: "",
    description: "",
    category: "Lainnya",
  })

  // isi otomatis form dengan data yang dipilih
  useEffect(() => {
    if (income) {
      setFormData({
        date: income.tanggal,
        amount: income.jumlah.toString(),
        description: income.catatan || "",
        category: income.sumber,
      })
    }
  }, [income])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!income) return

    try {
      const token = localStorage.getItem("token")
      if (!token) throw new Error("Token tidak ditemukan")

      const response = await fetch(`http://localhost:8000/api/pemasukan/${income.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sumber: formData.category,
          jumlah: formData.amount,
          tanggal: formData.date,
          catatan: formData.description,
        }),
      })

      if (!response.ok) throw new Error("Gagal memperbarui data")
      const data = await response.json()

      onUpdate(data.data)
      toast({
        title: "Berhasil!",
        description: "Data pemasukan berhasil diperbarui.",
      })
      onOpenChange(false)
    } catch (err: any) {
      toast({
        title: "Gagal",
        description: err.message || "Terjadi kesalahan saat memperbarui data",
        variant: "destructive",
      })
    }
  }

  if (!income) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Pemasukan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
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
            <Label htmlFor="category">Kategori</Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Gaji">Gaji</SelectItem>
                <SelectItem value="Bonus">Bonus</SelectItem>
                <SelectItem value="Freelance">Freelance</SelectItem>
                <SelectItem value="Investasi">Investasi</SelectItem>
                <SelectItem value="Lainnya">Lainnya</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Jumlah (Rp)</Label>
            <Input
              id="amount"
              type="number"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Keterangan</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1 bg-transparent"
            >
              Batal
            </Button>
            <Button type="submit" className="flex-1">
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
