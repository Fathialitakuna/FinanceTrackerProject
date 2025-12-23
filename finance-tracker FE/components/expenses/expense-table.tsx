"use client"

import { useState } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Pencil, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export interface Expense {
  id: number
  tanggal: string
  kategori: string
  jumlah: number
  catatan?: string
}

// ==================
// Interface fungsimya buat set-up parameter yang dikirim ke ExpenseTable
// Parameter ini nentuin function ama data yang diperlu oleh function edit & delete
interface ExpenseTableProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: number, catatan:string) => Promise<void> | void
}

export function ExpenseTable({ expenses, onEdit, onDelete }: ExpenseTableProps) {
  const { toast } = useToast()

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  // tambahan state buat nyimpen catatan dari expense yang mau dihapus
  const [selectedCatatan, setSelectedCatatan] = useState<string | null>(null)
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)

  // Fungsi buat nentuin warna badge kategori default
  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Belanja: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Tagihan: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
      Makanan: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Transport: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      Lainnya: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
    }
    return colors[category] || colors.Lainnya
  }

  if (expenses.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Belum ada pengeluaran tercatat</p>
      </div>
    )
  }

  // nambahin param catatan karena dibutuhin di handleDelete
  const handleDelete = async (id: number, selectedCatatan: string | null) => {
    try {
      await Promise.resolve(onDelete(id, selectedCatatan!))

      toast({
        title: "Berhasil!",
        description: "Pengeluaran berhasil dihapus.",
      })
    } catch (error: any) {
      toast({
        title: "Gagal",
        description:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat menghapus pengeluaran",
        variant: "destructive",
      })
    } finally {
      setConfirmOpen(false)
      setSelectedId(null)
      setSelectedCatatan(null)
    }
  }

  const openConfirm = (id: number, catatan: string | undefined) => {
    setSelectedId(id)
    setSelectedCatatan(catatan!) // "!" mastiian catatan tidak undefined
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (selectedId !== null && selectedCatatan !== null) {
      await handleDelete(selectedId, selectedCatatan)
    }
  }

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center w-[180px]">Tanggal</TableHead>
              <TableHead className="text-center w-[180px]">Hari</TableHead>
              <TableHead className="text-center w-[180px]">Kategori</TableHead>
              <TableHead className="text-center w-[180px]">Keterangan</TableHead>
              <TableHead className="text-center w-[180px]">Jumlah</TableHead>
              <TableHead className="text-center w-[180px]">Aksi</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {expenses.map((exp) => {
              const day = new Date(exp.tanggal).toLocaleDateString("id-ID", {
                weekday: "long",
              })

              return (
                <TableRow key={exp.id}>
                  <TableCell className="text-center">{exp.tanggal}</TableCell>

                  <TableCell className="text-center">{day}</TableCell>

                  <TableCell className="text-center">
                    <Badge className={`${getCategoryColor(exp.kategori)} mx-auto`}>
                      {exp.kategori}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-center">{exp.catatan || "-"}</TableCell>

                  <TableCell className="text-center">
                    {formatCurrency(exp.jumlah)}
                  </TableCell>

                  <TableCell className="flex justify-center gap-2">
                    <Button size="icon" variant="outline" onClick={() => onEdit(exp)}>
                      <Pencil className="w-4 h-4" />
                    </Button>

                    {/* nambah exp.catatan biar bisa ngirim data catatan */}
                    <Button size="icon" variant="destructive" onClick={() => openConfirm(exp.id, exp.catatan)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      {/* KONFIRMASI DELETE */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Hapus Pengeluaran</DialogTitle>
          </DialogHeader>

          <p>
            Apakah Anda yakin ingin menghapus pengeluaran ini?  
            Tindakan ini <strong>tidak dapat dibatalkan</strong>.
          </p>

          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Batal
            </Button>
            
            <Button variant="destructive" onClick={confirmDelete}>
              Hapus
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}