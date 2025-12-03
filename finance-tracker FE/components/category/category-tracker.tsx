"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { CategoryTable, Category } from "./category-table"
import { useToast } from "@/hooks/use-toast"
import AddCategoryDialog from "./add-category-dialog"
import EditCategoryDialog from "./edit-category-dialog" // ✅ Tambahkan ini

export function CategoryTracker() {
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false) // ✅
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null) // ✅

  const fetchCategories = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:8000/api/kategori", {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!res.ok) throw new Error("Failed to fetch categories")

      const json = await res.json()
      const data = json.data || json

      const formatted = data.map((item: any) => ({
        id: item.id,
        name: item.nama,
        type: item.jenis,
      }))

      setCategories(formatted)
    } catch (error) {
      toast({
        title: "Failed to load data",
        description: "Make sure Laravel server is running and API response is correct.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleAddCategory = () => fetchCategories()
  const handleDeleteCategory = async (id: number) => {
    const token = localStorage.getItem("token")
    if (!token) {
      toast({
        title: "Auth error",
        description: "Token tidak ditemukan, silakan login ulang.",
        variant: "destructive",
      })
      return
    }

    try {
      const res = await fetch(`http://localhost:8000/api/kategori/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      if (!res.ok) throw new Error("Failed to delete")

      toast({
        title: "Berhasil",
        description: "Kategori berhasil dihapus",
      })

      fetchCategories()
    } catch (error) {
      toast({
        title: "Gagal menghapus",
        description: "Terjadi kesalahan saat menghapus kategori.",
        variant: "destructive",
      })
    }
  }

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category)
    setIsEditDialogOpen(true)
  }

  const handleCategoryUpdated = () => {
    fetchCategories()
    setIsEditDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h2 className="text-3xl font-bold">Category Management</h2>
            <p className="text-muted-foreground">Add and manage your categories</p>
          </div>
        </div>

        <Button onClick={() => setIsCategoryDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" /> Tambah Kategori
        </Button>
      </div>

      {/* Table Section */}
      <Card>
        <CardHeader>
          <CardTitle>List of Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Loading data...</p>
          ) : (
            <CategoryTable
              categories={categories}
              onEdit={handleEditCategory} // ✅
              onDelete={handleDeleteCategory}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog Tambah Kategori */}
      <AddCategoryDialog
        open={isCategoryDialogOpen}
        onOpenChange={setIsCategoryDialogOpen}
        onCategoryAdded={handleAddCategory}
      />

      {/* ✅ Dialog Edit Kategori */}
      {selectedCategory && (
        <EditCategoryDialog
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          category={selectedCategory}
          onCategoryUpdated={handleCategoryUpdated}
        />
      )}
    </div>
  )
}