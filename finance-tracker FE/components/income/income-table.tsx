"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react" // 🟢 tambahkan import ikon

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
  onDelete: (id: number) => void
}

export function IncomeTable({ income, onEdit, onDelete }: IncomeTableProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Gaji: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
      Bonus: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
      Freelance: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
      Investasi: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
      Lainnya: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300",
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

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center w-[180px]">Tanggal</TableHead>
            <TableHead className="text-center w-[180px]">Hari</TableHead>
            <TableHead className="text-center w-[180px]">Kategori</TableHead>
            <TableHead className="text-center w-[250px]">Keterangan</TableHead>
            <TableHead className="text-center w-[180px]">Jumlah</TableHead>
            <TableHead className="text-center w-[180px]">Aksi</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {income.map((item) => (
            <TableRow key={item.id} className="text-center">
              <TableCell className="text-center">{item.tanggal}</TableCell>
              <TableCell className="text-center">
                {new Date(item.tanggal).toLocaleDateString("id-ID", { weekday: "long" })}
              </TableCell>
              <TableCell className="text-center">
                <Badge variant="secondary" className={`${getCategoryColor(item.sumber)} mx-auto`}>
                  {item.sumber}
                </Badge>
              </TableCell>
              <TableCell className="text-center">{item.catatan || "-"}</TableCell>
              <TableCell className="text-center font-semibold text-accent">
                {formatCurrency(item.jumlah)}
              </TableCell>
              <TableCell className="flex justify-center gap-2">
                <Button size="icon" variant="outline" onClick={() => onEdit(item)}>
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button size="icon" variant="destructive" onClick={() => onDelete(item.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
