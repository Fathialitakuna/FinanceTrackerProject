"use client"

import { SetStateAction, useEffect, useState } from "react"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"

import { IncomeTable, Income } from "./income-table"
import { AddIncomeDialog } from "./add-income-dialog"
import { EditIncomeDialog } from "./edit-income-dialog"
import AddCategoryDialog from "../category/add-category-dialog"
import { useToast } from "@/hooks/use-toast"

export function IncomeTracker() {
  const { toast } = useToast()

  const [income, setIncome] = useState<Income[]>([])
  const [rawIncome, setRawIncome] = useState<Income[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingIncome, setEditingIncome] = useState<Income | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)

  // === NEW: state for selected month
  const [selectedMonth, setSelectedMonth] = useState<string>("")

  // ====================================================
  // FETCH INCOME (manual + scheduler otomatis)
  // ====================================================
  const fetchIncome = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("token")

      const res1 = await fetch("http://localhost:8000/api/pemasukan", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const pemasukan = await res1.json()

      const res2 = await fetch("http://localhost:8000/api/scheduler", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const scheduler = await res2.json()

      const now = new Date()
      const currentMonth = now.getMonth() + 1
      const currentYear = now.getFullYear()

      const schedulerIncome = scheduler
        .filter((item: any) => item.jenis === "pemasukan")
        .filter((item: any) => {
          const start = new Date(item.tanggal_mulai)
          const end = item.tanggal_akhir ? new Date(item.tanggal_akhir) : null

          const inRange =
            start.getFullYear() <= currentYear &&
            (end === null || end.getFullYear() >= currentYear)

          return inRange
        })
        .map((item: any) => ({
          id: `sch-${item.id}`,
          sumber: item.catatan || "Jadwal otomatis",
          jumlah: item.jumlah,
          tanggal: item.tanggal_mulai,
          catatan: "(Scheduler) " + (item.catatan ?? ""),
        }))

      const merged = [...pemasukan, ...schedulerIncome]

      setIncome(merged)
      setRawIncome(merged)

    } catch (error) {
      toast({
        title: "Gagal memuat data",
        description: "Pastikan server Laravel berjalan.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Set default bulan → bulan sekarang
  useEffect(() => {
    const now = new Date()
    const defaultMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
    setSelectedMonth(defaultMonth)

    fetchIncome()
  }, [])

  // ADD
  const handleAddIncome = (newIncome: Income) => {
    setIncome((prev) => [newIncome, ...prev])
  }

  // EDIT
  const handleEditClick = (incomeItem: Income) => {
    setEditingIncome(incomeItem)
    setIsEditDialogOpen(true)
  }

  const handleUpdateIncome = (updated: Income) =>
    setIncome((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    )

  // DELETE
  const handleDeleteIncome = (id: number) => {
    setIncome((prev) => prev.filter((item) => item.id !== id))
  }

  // === FILTER BY DATE ===
  const filterByDate = (e: any) => {
    const selected = e.target.value
    setSelectedMonth(selected)

    const [year, month] = selected.split("-")

    const filtered = rawIncome.filter((item) => {
      const itemDate = new Date(item.tanggal)
      return (
        itemDate.getFullYear() === parseInt(year) &&
        itemDate.getMonth() + 1 === parseInt(month)
      )
    })

    setIncome(filtered)
  }

  const totalIncome = income.reduce((sum, item) => sum + Number(item.jumlah), 0)

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>

          <div>
            <h2 className="text-3xl font-bold">Pemasukan</h2>
            <p className="text-muted-foreground">
              Kelola dan pantau pemasukan Anda
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => setIsCategoryDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Kategori
          </Button>

          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Tambah Pemasukan
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Pemasukan Bulan Ini</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="text-3xl font-bold text-accent">
            {formatCurrency(totalIncome)}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {income.length} transaksi tercatat
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardAction>
            <input
              type="month"
              value={selectedMonth}
              onChange={filterByDate}
              className="border p-2 rounded"
            />
          </CardAction>
          <CardTitle>Riwayat Pemasukan</CardTitle>
        </CardHeader>

        <CardContent>
          {isLoading ? (
            <p>Memuat data...</p>
          ) : (
            <IncomeTable
              income={income}
              onEdit={handleEditClick}
              onDelete={handleDeleteIncome}
            />
          )}
        </CardContent>
      </Card>

      <AddIncomeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAdd={handleAddIncome}
        incomes={[]}
      />

      <EditIncomeDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        income={editingIncome}
        onUpdate={handleUpdateIncome}
      />

      <AddCategoryDialog
        open={isCategoryDialogOpen}
        onOpenChange={setIsCategoryDialogOpen}
      />
    </div>
  )
}