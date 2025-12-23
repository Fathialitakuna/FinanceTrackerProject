"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { IncomeTable, Income } from "./income-table";
import { AddIncomeDialog } from "./add-income-dialog";
import { EditIncomeDialog } from "./edit-income-dialog";
import AddCategoryDialog from "../category/add-category-dialog";
import { useToast } from "@/hooks/use-toast";

export function IncomeTracker() {
  const { toast } = useToast();

  const [incomes, setIncomes] = useState<Income[]>([]);
  const [rawIncomes, setRawIncomes] = useState<Income[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState("");

  const fetchIncomes = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("token");

      // 1. Ambil pemasukan manual
      const res1 = await fetch("http://localhost:8000/api/pemasukan", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const pemasukan = await res1.json();

      // 2. Ambil scheduler pemasukan
      const res2 = await fetch("http://localhost:8000/api/scheduler", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const scheduler = await res2.json();

      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();

      const schedulerIncome = scheduler
        .filter((item: any) => item.jenis === "pemasukan")
        .filter((item: any) => {
          const start = new Date(item.tanggal_mulai);
          const end = item.tanggal_akhir ? new Date(item.tanggal_akhir) : null;

          const inRange =
            start.getFullYear() <= currentYear &&
            (end === null || end.getFullYear() >= currentYear);

          return inRange;
        })
        .map((item: any) => ({
          id: `${item.id}`,
          kategori: item.catatan || "Jadwal otomatis",
          jumlah: item.jumlah,
          tanggal: item.tanggal_mulai,
          catatan: "(Scheduler) " + (item.catatan ?? ""),
        }));

      const merged = [...pemasukan, ...schedulerIncome];
      setIncomes(merged);
      setRawIncomes(merged);
    } catch (error) {
      toast({
        title: "Gagal memuat data",
        description: "Pastikan server Laravel berjalan.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  const filterByDate = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSelectedMonth(value);

    if (!value) {
      setIncomes(rawIncomes);
      return;
    }

    const [year, month] = value.split("-").map(Number);

    const filtered = rawIncomes.filter((item) => {
      const tgl = new Date(item.tanggal);
      return tgl.getFullYear() === year && tgl.getMonth() + 1 === month;
    });

    setIncomes(filtered);
  };

  const handleAddIncome = async (newIncome: Omit<Income, "id">) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch("http://localhost:8000/api/pemasukan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(newIncome),
      });

      if (!response.ok) throw new Error("Gagal menambahkan pemasukan");
      const result = await response.json();
      setIncomes((prev) => [result.data, ...prev]);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleDelete = async (id: number, catatan: string) => {
    try {
      if (catatan.toLowerCase().includes("scheduler")) {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:8000/api/scheduler/${id}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok) throw new Error("Gagal menghapus jadwal pemasukan");
      } else {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:8000/api/pemasukan/${id}`,
          {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (!response.ok) throw new Error("Gagal menghapus pemasukan");
      }

      setIncomes((prev) => prev.filter((inc) => inc.id !== id));
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleEdit = async (updated: Income) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:8000/api/pemasukan/${updated.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(updated),
        }
      );

      if (!response.ok) throw new Error("Gagal memperbarui pemasukan");

      const result = await response.json();
      setIncomes((prev) =>
        prev.map((i) => (i.id === updated.id ? result.data : i))
      );
      setEditingIncome(null);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const totalIncome = incomes.reduce((sum, i) => sum + Number(i.jumlah), 0);

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(n);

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
            <h2 className="text-3xl font-bold tracking-tight">Pemasukan</h2>
            <p className="text-muted-foreground">
              Kelola dan pantau pemasukan Anda
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsCategoryDialogOpen(true)}
            className="mr-2"
          >
            <Plus className="h-4 w-4 mr-2" /> Tambah Kategori
          </Button>
          <Button onClick={() => setIsDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" /> Tambah Pemasukan
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Total Pemasukan Bulan Ini</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">
            {formatCurrency(totalIncome)}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {incomes.length} transaksi tercatat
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
              incomes={incomes}
              onEdit={setEditingIncome}
              onDelete={handleDelete}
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

      <AddCategoryDialog
        open={isCategoryDialogOpen}
        onOpenChange={setIsCategoryDialogOpen}
      />

      {editingIncome && (
        <EditIncomeDialog
          open={true}
          income={editingIncome}
          onOpenChange={(open) => {
            if (!open) setEditingIncome(null);
          }}
          onUpdate={handleEdit}
          onClose={function (): void {
            throw new Error("Function not implemented.");
          }}
        />
      )}
    </div>
  );
}
