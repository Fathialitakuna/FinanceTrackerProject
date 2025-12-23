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

export interface Income {
  id: number
  tanggal: string
  kategori: string
  jumlah: number
  catatan?: string
}

interface IncomeTableProps {
  incomes: Income[]
  onEdit: (income: Income) => void
  onDelete: (id: number, catatan: string) => Promise<void> | void
}

export function IncomeTable({ incomes, onEdit, onDelete }: IncomeTableProps) {
  const { toast } = useToast()

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [selectedCatatan, setSelectedCatatan] = useState<string | null>(null)

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Gaji: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      Bonus: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Investasi: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Lainnya: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
    }
    return colors[category] || colors.Lainnya
  }

  if (incomes.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Belum ada pemasukan tercatat</p>
      </div>
    )
  }

  const handleDelete = async (id: number, selectedCatatan: string | null) => {
    try {
      await Promise.resolve(onDelete(id, selectedCatatan!))
      toast({
        title: "Berhasil!",
        description: "Pemasukan berhasil dihapus.",
      })
    } catch (error: any) {
      toast({
        title: "Gagal",
        description:
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat menghapus pemasukan",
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
    setSelectedCatatan(catatan || null)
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
            {incomes.map((inc) => {
              const day = new Date(inc.tanggal).toLocaleDateString("id-ID", {
                weekday: "long",
              })

              return (
                <TableRow key={inc.id}>
                  <TableCell className="text-center">{inc.tanggal}</TableCell>
                  <TableCell className="text-center">{day}</TableCell>
                  <TableCell className="text-center">
                    <Badge className={`${getCategoryColor(inc.kategori)} mx-auto`}>
                      {inc.kategori}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">{inc.catatan || "-"}</TableCell>
                  <TableCell className="text-center">
                    {formatCurrency(inc.jumlah)}
                  </TableCell>
                  <TableCell className="flex justify-center gap-2">
                    <Button size="icon" variant="outline" onClick={() => onEdit(inc)}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="destructive"
                      onClick={() => openConfirm(inc.id, inc.catatan)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Hapus Pemasukan</DialogTitle>
          </DialogHeader>
          <p>
            Apakah Anda yakin ingin menghapus pemasukan ini?  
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