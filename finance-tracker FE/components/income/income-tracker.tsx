"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingIncome, setEditingIncome] = useState<Income | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)


  // ambil data
  const fetchIncome = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:8000/api/pemasukan", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      if (!res.ok) throw new Error("Gagal mengambil data")
      const data = await res.json()
      setIncome(data)
    } catch {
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
    fetchIncome()
  }, [])

  const handleAddIncome = (newIncome: Income) => {
    setIncome((prev) => [newIncome, ...prev])
  }

  const handleEditClick = (incomeItem: Income) => {
    setEditingIncome(incomeItem)
    setIsEditDialogOpen(true)
  }

  const handleUpdateIncome = (updated: Income) => {
    setIncome((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
  }

  const handleDeleteIncome = (id: number) => {
    setIncome((prev) => prev.filter((item) => item.id !== id))
  }

  const totalIncome = income.reduce((sum, item) => sum + Number(item.jumlah), 0)
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(amount)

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
            <p className="text-muted-foreground">Kelola dan pantau pemasukan Anda</p>
          </div>
        </div>
        <Button onClick={() => setIsCategoryDialogOpen(true)} className="ml-auto mr-2">
          <Plus className="h-4 w-4 mr-2" /> Tambah Kategori
        </Button>

        <Button onClick={() => setIsDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Pemasukan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Pemasukan Bulan Ini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-accent">{formatCurrency(totalIncome)}</div>
          <p className="text-sm text-muted-foreground mt-1">{income.length} transaksi tercatat</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Riwayat Pemasukan</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Memuat data...</p>
          ) : (
            <IncomeTable income={income} onEdit={handleEditClick} onDelete={handleDeleteIncome} />
          )}
        </CardContent>
      </Card>

      <AddIncomeDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} onAdd={handleAddIncome} />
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
