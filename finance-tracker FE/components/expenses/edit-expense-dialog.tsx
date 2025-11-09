"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Expense } from "./expense-table"

interface EditExpenseDialogProps {
  expense: Expense
  onSave: (updated: Expense) => Promise<void>
  onClose: () => void 
}

export function EditExpenseDialog({ expense, onSave, onClose }: EditExpenseDialogProps) {
  const [formData, setFormData] = useState(expense)

  useEffect(() => {
    setFormData(expense)
  }, [expense])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
  }

  const handleSubmit = async () => {
    await onSave(formData)
    onClose()
  }

  return (
    <Dialog open={!!expense} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Pengeluaran</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div>
            <Label>Tanggal</Label>
            <Input
              type="date"
              name="tanggal"
              value={formData.tanggal || ""}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Kategori</Label>
            <Input
              type="text"
              name="kategori"
              value={formData.kategori || ""}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Jumlah</Label>
            <Input
              type="number"
              name="jumlah"
              value={formData.jumlah || ""}
              onChange={handleChange}
            />
          </div>
          <div>
            <Label>Catatan</Label>
            <Input
              type="text"
              name="catatan"
              value={formData.catatan || ""}
              onChange={handleChange}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>Simpan</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
