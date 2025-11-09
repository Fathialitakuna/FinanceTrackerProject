"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2 } from "lucide-react"

export interface Category {
  id: number
  name: string
  type: "pemasukan" | "pengeluaran"
}

interface CategoryTableProps {
  categories: Category[]
  onEdit: (category: Category) => void
  onDelete: (id: number) => void
}

export function CategoryTable({ categories, onEdit, onDelete }: CategoryTableProps) {
  if (categories.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No categories added yet</p>
      </div>
    )
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-center w-[300px]">Category Name</TableHead>
            <TableHead className="text-center w-[200px]">Type</TableHead>
            <TableHead className="text-center w-[160px]">Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {categories.map((item) => (
            <TableRow key={item.id} className="text-center">
              <TableCell>{item.name}</TableCell>
              <TableCell className="capitalize">{item.type}</TableCell>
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
