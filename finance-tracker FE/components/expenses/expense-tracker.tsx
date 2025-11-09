  "use client"

  import { useState, useEffect } from "react"
  import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
  import { Button } from "@/components/ui/button"
  import { Plus, ArrowLeft } from "lucide-react"
  import Link from "next/link"
  import { ExpenseTable, Expense } from "./expense-table"
  import { AddExpenseDialog } from "./add-expense-dialog"
  import { EditExpenseDialog } from "./edit-expense-dialog"
  import AddCategoryDialog from "../category/add-category-dialog" // ✅ tambahkan import

  export function ExpenseTracker() {
    const [expenses, setExpenses] = useState<Expense[]>([])
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false) // ✅ state baru
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null)

    // ✅ Ambil data pengeluaran dari backend
    useEffect(() => {
      const fetchExpenses = async () => {
        try {
          const token = localStorage.getItem("token")
          const response = await fetch("http://localhost:8000/api/pengeluaran", {
            headers: { Authorization: `Bearer ${token}` },
          })
          if (!response.ok) throw new Error("Gagal mengambil data pengeluaran")
          const data = await response.json()
          setExpenses(data)
        } catch (error) {
          console.error("Error:", error)
        }
      }

      fetchExpenses()
    }, [])

    // ✅ Tambah pengeluaran baru (POST)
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

    // ✅ Hapus pengeluaran (DELETE)
    const handleDelete = async (id: number) => {
      try {
        const token = localStorage.getItem("token")
        const response = await fetch(`http://localhost:8000/api/pengeluaran/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        })

        if (!response.ok) throw new Error("Gagal menghapus data")
        setExpenses((prev) => prev.filter((exp) => exp.id !== id))
      } catch (error) {
        console.error("Error:", error)
      }
    }

    // ✅ Edit pengeluaran (PUT)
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

        setExpenses((prev) => prev.map((e) => (e.id === updated.id ? result.data : e)))
        setEditingExpense(null)
      } catch (error) {
        console.error("Error:", error)
      }
    }

    const totalExpense = expenses.reduce((sum, e) => sum + Number(e.jumlah), 0)
    const formatCurrency = (n: number) =>
      new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)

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
            {/* ✅ Tombol tambah kategori */}
            <Button onClick={() => setIsCategoryDialogOpen(true)} className="ml-auto mr-2">
            <Plus className="h-4 w-4 mr-2" /> Tambah Kategori
          </Button>

            {/* ✅ Tombol tambah pengeluaran */}
            <Button onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" /> Tambah Pengeluaran
            </Button>
          </div>
        </div>

        {/* Total */}
        <Card>
          <CardHeader>
            <CardTitle>Total Pengeluaran Bulan Ini</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">{formatCurrency(totalExpense)}</div>
            <p className="text-sm text-muted-foreground mt-1">{expenses.length} transaksi tercatat</p>
          </CardContent>
        </Card>

        {/* Tabel */}
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Pengeluaran</CardTitle>
          </CardHeader>
          <CardContent>
            <ExpenseTable expenses={expenses} onEdit={setEditingExpense} onDelete={handleDelete} />
          </CardContent>
        </Card>

        {/* Dialog Tambah & Edit */}
        <AddExpenseDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onAdd={handleAddExpense} />
        <AddCategoryDialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen} /> {/* ✅ dialog kategori */}
        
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
