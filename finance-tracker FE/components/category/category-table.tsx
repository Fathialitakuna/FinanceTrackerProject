"use client"

import { useState } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Pencil, Trash2 } from "lucide-react"

export interface Category {
  id: number
  name: string
  type: "pemasukan" | "pengeluaran"
}

interface CategoryTableProps {
  categories: Category[]
  onEdit: (category: Category) => void
  onDelete: (id: number) => Promise<void> | void
}

export function CategoryTable({ categories, onEdit, onDelete }: CategoryTableProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const openConfirm = (id: number) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (selectedId === null) return

    await Promise.resolve(onDelete(selectedId))
    setConfirmOpen(false)
    setSelectedId(null)
  }

  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No categories added yet</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-center w-[180px]">Nama Kategori</TableHead>
              <TableHead className="text-center w-[180px]">Tipe</TableHead>
              <TableHead className="text-center w-[180px]">Aksi</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {categories.map((item) => (
              <TableRow key={item.id} className="text-center">
                <TableCell>{item.name}</TableCell>
                <TableCell className="capitalize">{item.type}</TableCell>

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

      {/* Dialog Konfirmasi Hapus */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Hapus Kategori</DialogTitle>
          </DialogHeader>

          <div className="py-2">
            <p>
              Apakah Anda yakin ingin menghapus kategori ini? <br />
              Tindakan ini tidak dapat dibatalkan.
            </p>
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