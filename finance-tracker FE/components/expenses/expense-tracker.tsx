"use client"

import { useState, useEffect } from "react"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { ExpenseTable, Expense } from "./expense-table"
import { AddExpenseDialog } from "./add-expense-dialog"
import { EditExpenseDialog } from "./edit-expense-dialog"
import AddCategoryDialog from "../category/add-category-dialog"
import { useToast } from "@/hooks/use-toast"

export function ExpenseTracker() {
  const { toast } = useToast()

  const [expenses, setExpenses] = useState<Expense[]>([])
  const [rawExpenses, setRawExpenses] = useState<Expense[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // ==== FILTER STATE ====
  const [selectedMonth, setSelectedMonth] = useState("")

  // ===============================
  // FETCH PENGELUARAN + SCHEDULER
  // ===============================
  const fetchExpenses = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("token")

      // 1. Ambil pengeluaran manual
      const res1 = await fetch("http://localhost:8000/api/pengeluaran", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const pengeluaran = await res1.json()

      // 2. Ambil scheduler
      const res2 = await fetch("http://localhost:8000/api/scheduler", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const scheduler = await res2.json()

      // 3. Filter scheduler aktif bulan ini
      const now = new Date()
      const currentMonth = now.getMonth() + 1
      const currentYear = now.getFullYear()

      const schedulerExpense = scheduler
        .filter((item: any) => item.jenis === "pengeluaran")
        .filter((item: any) => {
          const start = new Date(item.tanggal_mulai)
          const end = item.tanggal_akhir ? new Date(item.tanggal_akhir) : null

          const inRange =
            start.getFullYear() <= currentYear &&
            (end === null || end.getFullYear() >= currentYear)

          return inRange
        })
        .map((item: any) => ({
          id: `${item.id}`,
          kategori: item.catatan || "Jadwal otomatis",
          jumlah: item.jumlah,
          tanggal: item.tanggal_mulai,
          catatan: "(Scheduler) " + (item.catatan ?? ""),
        }))

      // 4. Gabungkan pengeluaran manual + scheduler
      const merged = [...pengeluaran, ...schedulerExpense]

      setExpenses(merged)
      setRawExpenses(merged)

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

  useEffect(() => {
    fetchExpenses()
  }, [])

  // ===============================
  // FILTER BY DATE
  // ===============================
  const filterByDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSelectedMonth(value)

    if (!value) {
      setExpenses(rawExpenses)
      return
    }

    const [year, month] = value.split("-").map(Number)

    const filtered = rawExpenses.filter((item) => {
      const tgl = new Date(item.tanggal)
      return (
        tgl.getFullYear() === year &&
        tgl.getMonth() + 1 === month
      )
    })

    setExpenses(filtered)
  }

  // ===============================
  // TAMBAH
  // ===============================
  const handleAddExpense = async (newExpense: Omit<Expense, "id">) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch("http://localhost:8000/api/pengeluaran", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newExpense),
      })

      if (!response.ok) throw new Error("Gagal menambahkan pengeluaran")
      const result = await response.json()

      setExpenses((prev) => [result.data, ...prev])
    } catch (error) {
      console.error("Error:", error)
    }
  }

  // ===============================
  // DELETE
  // ===============================
  const handleDelete = async (id: number, catatan:string) => {
    // tambahan log buat ngecek parameter yang diterima
    console.log("handleDelete called with id:", id, "and catatan:", catatan);

    // cek apakah catatan mengandung kata "scheduler"
    try {
      if (catatan.toLowerCase().indexOf("scheduler".toLowerCase())!= -1) {
      console.log("Deleting expense with id:", id);
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:8000/api/scheduler/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })        
            if (!response.ok) throw new Error("Gagal menghapus data")
      } else {
      console.log("Deleting expense with id:", id);
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:8000/api/pengeluaran/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      })
            if (!response.ok) throw new Error("Gagal menghapus data")
      }


      setExpenses((prev) => prev.filter((exp) => exp.id !== id))
    } catch (error) {
      console.error("Error:", error)
    }
  }

  // ===============================
  // EDIT
  // ===============================
  const handleEdit = async (updated: Expense) => {
    try {
      const token = localStorage.getItem("token")
      const response = await fetch(`http://localhost:8000/api/pengeluaran/${updated.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(updated),
      })

      if (!response.ok) throw new Error("Gagal memperbarui pengeluaran")

      const result = await response.json()

      setExpenses((prev) =>
        prev.map((e) => (e.id === updated.id ? result.data : e))
      )

      setEditingExpense(null)
    } catch (error) {
      console.error("Error:", error)
    }
  }

  // ===============================
  // TOTAL
  // ===============================
  const totalExpense = expenses.reduce((sum, e) => sum + Number(e.jumlah), 0)

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(n)

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Pengeluaran</h2>
            <p className="text-muted-foreground">Kelola dan pantau pengeluaran Anda</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={() => setIsCategoryDialogOpen(true)} className="mr-2">
            <Plus className="h-4 w-4 mr-2" /> Tambah Kategori
          </Button>

          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Tambah Pengeluaran
          </Button>
        </div>
      </div>

      {/* Total Pengeluaran */}
      <Card>
        <CardHeader>
          <CardTitle>Total Pengeluaran Bulan Ini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-destructive">
            {formatCurrency(totalExpense)}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {expenses.length} transaksi tercatat
          </p>
        </CardContent>
      </Card>

      {/* Tabel */}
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
          <CardTitle>Riwayat Pengeluaran</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Memuat data...</p>
          ) : (
            <ExpenseTable
              expenses={expenses}
              onEdit={setEditingExpense}
              onDelete={handleDelete}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <AddExpenseDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAdd={handleAddExpense}
      />

      <AddCategoryDialog
        open={isCategoryDialogOpen}
        onOpenChange={setIsCategoryDialogOpen}
      />

      {editingExpense && (
        <EditExpenseDialog
          expense={editingExpense}
          onClose={() => setEditingExpense(null)}
          onSave={handleEdit}
        />
      )}
    </div>
  )
}