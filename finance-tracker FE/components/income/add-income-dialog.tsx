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

interface AddIncomeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onAdd: (income: any) => void
  incomes: any[]; // Tambahkan prop untuk daftar pemasukan
  // setIncomes: React.Dispatch<React.SetStateAction<any[]>>; // Fungsi untuk memperbarui daftar pemasukan
}

export function AddIncomeDialog({ open, onOpenChange, onAdd, incomes }: AddIncomeDialogProps) {
  const { toast } = useToast()
  const [categories, setCategories] = useState<{ id: number; nama: string; jenis: string }[]>([])
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split("T")[0],
    time: new Date().toTimeString().slice(0, 5),
    amount: "",
    description: "",
    category: "",
  })
  const [openConfirmDialog, setOpenConfirmDialog] = useState(false);
  const [incomeToDelete, setIncomeToDelete] = useState<number | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("token")
        const res = await fetch("http://localhost:8000/api/kategori", {
          headers: { Authorization: `Bearer ${token}` },
        })
        if (!res.ok) throw new Error("Gagal memuat kategori")
        const data = await res.json()

        // 🔹 Filter kategori yang jenisnya "pemasukan"
        const filtered = data.filter((item: any) => item.jenis === "pemasukan")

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

      const response = await fetch("http://localhost:8000/api/pemasukan", {
        method: "POST",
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

      if (!response.ok) throw new Error("Gagal menambah pemasukan")
      const data = await response.json()
      onAdd(data.data)
      // setIncomes((prev) => [...prev, data.data]); // Update daftar pemasukan

      toast({
        title: "Berhasil!",
        description: "Pemasukan berhasil ditambahkan",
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
        description: error.message || "Terjadi kesalahan saat menambah pemasukan",
        variant: "destructive",
      })
    }
  }

  const handleDelete = async () => {
    if (incomeToDelete === null) return;

    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:8000/api/pemasukan/${incomeToDelete}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error("Gagal menghapus pemasukan");

      // Update state untuk menghapus item dari daftar
      // setIncomes((prev) => prev.filter((income) => income.id !== incomeToDelete));

      toast({
        title: "Berhasil!",
        description: "Pemasukan berhasil dihapus.",
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "string"
          ? error
          : "Terjadi kesalahan saat menghapus pemasukan";

      toast({
        title: "Gagal",
        description: message,
        variant: "destructive",
      });
    } finally {
      // setConfirmOpen(false);
      // setSelectedId(null);
}
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Tambah Pemasukan Baru</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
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

            <div className="space-y-2">
              <Label htmlFor="category">Kategori</Label>
              <Select
                value={formData.category}
                onValueChange={(value) => setFormData({ ...formData, category: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih kategori pemasukan" />
                </SelectTrigger>
                <SelectContent>
                  {categories.length === 0 ? (
                    <SelectItem value=" ">Tidak ada kategori pemasukan</SelectItem>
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

            <div className="space-y-2">
              <Label htmlFor="description">Keterangan</Label>
              <Textarea
                id="description"
                placeholder="Dari mana pemasukan ini?"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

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

      {/* Dialog Konfirmasi Hapus */}
      <Dialog open={openConfirmDialog} onOpenChange={setOpenConfirmDialog}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Konfirmasi Hapus</DialogTitle>
          </DialogHeader>
          <p>Apakah Anda yakin ingin menghapus pemasukan ini?</p>
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={() => setOpenConfirmDialog(false)}>Batal</Button>
            <Button onClick={handleDelete}>Hapus</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}