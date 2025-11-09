"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"

export interface Expense {
  id: number
  tanggal: string
  kategori: string
  jumlah: number
  catatan?: string
}

interface ExpenseTableProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: number) => void
}

export function ExpenseTable({ expenses, onEdit, onDelete }: ExpenseTableProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)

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

  return (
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
            const dateObj = new Date(exp.tanggal)
            const day = dateObj.toLocaleDateString("id-ID", { weekday: "long" })
            return (
              <TableRow key={exp.id}>
                <TableCell className="text-center">{exp.tanggal}</TableCell>
                <TableCell className="text-center">{day}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="secondary" className={getCategoryColor(exp.kategori)}>
                    {exp.kategori}
                  </Badge>
                </TableCell>
                <TableCell className="text-center">{exp.catatan || "-"}</TableCell>
                <TableCell className="text-center" /*className="text-right font-semibold text-destructive"*/>
                  {formatCurrency(exp.jumlah)}
                </TableCell>
                <TableCell className="flex justify-center gap-2">
                  <Button size="icon" variant="outline" onClick={() => onEdit(exp)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button size="icon" variant="destructive" onClick={() => onDelete(exp.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
