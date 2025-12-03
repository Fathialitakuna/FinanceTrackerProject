"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Pencil, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

export interface Income {
  id: number
  tanggal: string
  jumlah: number
  sumber: string
  catatan?: string
}

interface IncomeTableProps {
  income: Income[]
  onEdit: (income: Income) => void
  onDelete: (id: number) => Promise<void> | void
}

export function IncomeTable({ income, onEdit, onDelete }: IncomeTableProps) {
  const { toast } = useToast()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Gaji: "bg-green-100 text-green-800",
      Bonus: "bg-blue-100 text-blue-800",
      Freelance: "bg-purple-100 text-purple-800",
      Investasi: "bg-yellow-100 text-yellow-800",
      Lainnya: "bg-gray-100 text-gray-800",
    }
    return colors[category] || colors.Lainnya
  }

  if (income.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Belum ada pemasukan tercatat</p>
      </div>
    )
  }

   const handleDelete = async (incomeToDelete:any) => {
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

    // update parent state agar UI ter-update langsung tanpa refresh
    await Promise.resolve(onDelete(incomeToDelete))

    toast({
      title: "Berhasil!",
      description: "Pemasukan berhasil dihapus.",
    });
  } catch (error: any) {
    toast({
      title: "Gagal",
      description:
        error instanceof Error
          ? error.message
          : typeof error === "string"
          ? error
          : "Terjadi kesalahan saat menghapus pemasukan",
      variant: "destructive",
    })
  } finally {
    setConfirmOpen(false)
    setSelectedId(null)
  }
}

  const openConfirm = (id: number) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (selectedId === null) return
    await handleDelete(selectedId)
  }

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center">Tanggal</TableHead>
              <TableHead className="text-center">Hari</TableHead>
              <TableHead className="text-center">Kategori</TableHead>
              <TableHead className="text-center">Keterangan</TableHead>
              <TableHead className="text-center">Jumlah</TableHead>
              <TableHead className="text-center">Aksi</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {income.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="text-center">{item.tanggal}</TableCell>

                <TableCell className="text-center">
                  {new Date(item.tanggal).toLocaleDateString("id-ID", {
                    weekday: "long",
                  })}
                </TableCell>

                <TableCell className="text-center">
                  <Badge className={`${getCategoryColor(item.sumber)} mx-auto`}>{item.sumber}</Badge>
                </TableCell>

                <TableCell className="text-center">{item.catatan || "-"}</TableCell>

                <TableCell className="text-center font-semibold">{formatCurrency(item.jumlah)}</TableCell>

                <TableCell className="flex justify-center gap-2">
                  <Button size="icon" variant="outline" onClick={() => onEdit(item)}>
                    <Pencil className="w-4 h-4" />
                  </Button>

                  <Button size="icon" variant="destructive" onClick={() => openConfirm(item.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Konfirmasi hapus */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Hapus pemasukan</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p>Apakah Anda yakin ingin menghapus pemasukan ini? Tindakan ini tidak dapat dibatalkan.</p>
          </div>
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