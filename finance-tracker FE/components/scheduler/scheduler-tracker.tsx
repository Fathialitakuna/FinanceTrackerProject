"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, ArrowLeft } from "lucide-react"
import Link from "next/link"
import AddSchedulerDialog, { SchedulerData } from "./add-scheduler-dialog"
import { SchedulerTable, SchedulerItem } from "./scheduler-table"
import { useToast } from "@/hooks/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

export function SchedulerTracker() {
  const { toast } = useToast()
  const [items, setItems] = useState<SchedulerItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<SchedulerItem | null>(null)

  const [confirmOpen, setConfirmOpen] = useState(false)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const fetchSchedulers = async () => {
    try {
      setIsLoading(true)
      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:8000/api/scheduler", {
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      if (!res.ok) throw new Error("Gagal mengambil scheduler")
      setItems(await res.json())
    } catch (err) {
      toast({
        title: "Gagal memuat data",
        description: "Pastikan backend berjalan.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSchedulers()
    console.log("+++++++++++++++++++++++++++")
  }, [])

  const handleCreateOrUpdate = async (payload: SchedulerData, mode: "create" | "edit") => {
    const token = localStorage.getItem("token")

    if (mode === "create") {
      const res = await fetch("http://localhost:8000/api/scheduler", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(payload),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Gagal menambah scheduler")

      setItems((prev) => [result.data, ...prev])
      return
    }

    if (editing) {
      const res = await fetch(`http://localhost:8000/api/scheduler/${editing.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : "",
        },
        body: JSON.stringify(payload),
      })

      const result = await res.json()
      if (!res.ok) throw new Error(result.message || "Gagal mengubah scheduler")

      setItems((prev) => prev.map((it) => (it.id === result.data.id ? result.data : it)))
      setEditing(null)
    }
  }

  const openDeleteDialog = (id: number) => {
    setSelectedId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!selectedId) return
    try {
      const token = localStorage.getItem("token")
      const res = await fetch(`http://localhost:8000/api/scheduler/${selectedId}`, {
        method: "DELETE",
        headers: { Authorization: token ? `Bearer ${token}` : "" },
      })

      const result = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(result.message || "Gagal menghapus scheduler")

      setItems((prev) => prev.filter((it) => it.id !== selectedId))

      toast({
        title: "Berhasil",
        description: "Scheduler berhasil dihapus.",
      })
    } catch (error: any) {
      toast({
        title: "Gagal menghapus",
        description: error?.message ?? "Terjadi kesalahan",
        variant: "destructive",
      })
    } finally {
      setConfirmOpen(false)
      setSelectedId(null)
    }
  }

  return (
    <div className="p-6">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>

          <div>
            <h1 className="text-3xl font-bold">Jadwal Otomatis</h1>
            <p className="text-sm text-muted-foreground">Kelola jadwal pemasukan / pengeluaran otomatis</p>
          </div>
        </div>

        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Tambah Jadwal
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>List Scheduler</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p>Memuat data...</p>
          ) : (
            <SchedulerTable
              items={items}
              onEdit={(item) => {
                setEditing(item)
                setDialogOpen(true)
              }}
              onDeleteClick={(id) => openDeleteDialog(id)}
            />
          )}
        </CardContent>
      </Card>

      {/* Dialog Form */}
      <AddSchedulerDialog
        open={dialogOpen}
        onOpenChange={(v) => {
          setDialogOpen(v)
          if (!v) setEditing(null)
        }}
        initialData={editing}
        onSubmit={handleCreateOrUpdate}
      />

      {/* Dialog Confirm Delete */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Hapus Jadwal</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p>Apakah Anda yakin ingin menghapus jadwal ini? Tindakan ini tidak dapat dibatalkan.</p>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Batal
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Hapus
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}