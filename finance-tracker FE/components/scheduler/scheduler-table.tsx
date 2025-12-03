"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Edit, Trash2 } from "lucide-react"

export interface SchedulerItem {
  id: number
  jumlah: number
  jenis: "pemasukan" | "pengeluaran"
  kategori_id: number
  kategori?: { id: number; nama: string } | null
  repeat_type: "daily" | "weekly" | "monthly" | "yearly"
  tanggal_mulai: string
  tanggal_akhir?: string | null
  catatan?: string | null
}

interface SchedulerTableProps {
  items: SchedulerItem[]
  onEdit: (item: SchedulerItem) => void
  onDeleteClick: (id: number) => void
}

export function SchedulerTable({ items, onEdit, onDeleteClick }: SchedulerTableProps) {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)

  const mapRepeat = (r: string) => {
    switch (r) {
      case "daily": return "Harian"
      case "weekly": return "Mingguan"
      case "monthly": return "Bulanan"
      case "yearly": return "Tahunan"
      default: return r
    }
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center">Nama / Catatan</TableHead>
            <TableHead className="text-center">Tipe</TableHead>
            <TableHead className="text-center">Kategori</TableHead>
            <TableHead className="text-center">Jumlah</TableHead>
            <TableHead className="text-center">Pengulangan</TableHead>
            <TableHead className="text-center">Mulai</TableHead>
            <TableHead className="text-center">Aksi</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {items.map((it) => (
            <TableRow key={it.id}>
              <TableCell className="text-center">{it.catatan || `#${it.id}`}</TableCell>
              <TableCell className="text-center">{it.jenis === "pemasukan" ? "Pemasukan" : "Pengeluaran"}</TableCell>
              <TableCell className="text-center">{it.kategori?.nama ?? it.kategori_id}</TableCell>
              <TableCell className="text-center font-semibold">{formatCurrency(Number(it.jumlah))}</TableCell>
              <TableCell className="text-center">{mapRepeat(it.repeat_type)}</TableCell>
              <TableCell className="text-center">{it.tanggal_mulai}</TableCell>
              <TableCell className="flex justify-center gap-2">
                <Button size="icon" variant="outline" onClick={() => onEdit(it)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => onDeleteClick(it.id)}
                >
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