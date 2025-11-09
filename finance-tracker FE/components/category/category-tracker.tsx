"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"
import { CategoryTable, Category } from "./category-table"
import { useToast } from "@/hooks/use-toast"

export function CategoryTracker() {
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const fetchCategories = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:8000/api/kategori", {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) throw new Error("Failed to fetch categories")
      const data = await res.json()
      setCategories(data)
    } catch {
      toast({
        title: "Failed to load data",
        description: "Make sure Laravel server is running.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleAddCategory = (newCategory: Category) => {
    setCategories((prev) => [newCategory, ...prev])
  }

  const handleUpdateCategory = (updated: Category) => {
    setCategories((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
  }

  const handleDeleteCategory = (id: number) => {
    setCategories((prev) => prev.filter((item) => item.id !== id))
  }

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
            <h2 className="text-3xl font-bold">Category Management</h2>
            <p className="text-muted-foreground">Add and manage your categories</p>
          </div>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" /> Add Category
        </Button>
      </div>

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
              onEdit={handleUpdateCategory}
              onDelete={handleDeleteCategory}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}