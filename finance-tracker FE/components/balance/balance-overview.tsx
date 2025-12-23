"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, TrendingUp, TrendingDown, Wallet } from "lucide-react";
import Link from "next/link";
import { BalanceChart } from "./balance-chart";
import { MonthlyComparison } from "./monthly-comparison";

interface OverviewData {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  monthlyTrend: {
    month: string;
    income: number;
    expense: number;
  }[];
}

export function BalanceOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Tidak ada token autentikasi");
          setLoading(false);
          return;
        }

        const res = await fetch("http://localhost:8000/api/overview", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) throw new Error("Gagal mengambil data keuangan");
        const result = await res.json();
        setData(result.data);
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan saat memuat data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h2 className="text-3xl font-bold">Total Saldo</h2>
        </div>
        <p className="text-muted-foreground">Memuat data...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h2 className="text-3xl font-bold">Total Saldo</h2>
        </div>
        <p className="text-destructive">{error || "Data tidak tersedia"}</p>
      </div>
    );
  }

  const savingsRate =
    data.totalIncome > 0
      ? ((data.totalIncome - data.totalExpense) / data.totalIncome) * 100
      : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Total Saldo</h2>
          <p className="text-muted-foreground">
            Ringkasan lengkap keuangan Anda
          </p>
        </div>
      </div>

      {/* Current Balance Card */}
      <Card className="bg-gradient-to-br from-blue-900 to-blue-950 text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white/90">
            <Wallet className="h-5 w-5" />
            Saldo Saat Ini
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold mb-2">
            {formatCurrency(data.totalBalance)}
          </div>
          <p className="text-sm text-white/80">
            Tingkat tabungan: {savingsRate.toFixed(1)}% dari pemasukan
          </p>
        </CardContent>
      </Card>

      {/* Income vs Expense Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pemasukan
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-green-800" /> {/* Hijau tua */}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-800">
              {formatCurrency(data.totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Bulan ini</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Pengeluaran
            </CardTitle>
            <TrendingDown className="h-4 w-4 text-red-800" /> {/* Merah tua */}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-800">
              {formatCurrency(data.totalExpense)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">Bulan ini</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <BalanceChart data={data.monthlyTrend} />
        <MonthlyComparison
          income={data.totalIncome}
          expense={data.totalExpense}
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Aksi Cepat</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-3">
          <Button asChild className="flex-1">
            <Link href="/dashboard/income">Tambah Pemasukan</Link>
          </Button>
          <Button asChild variant="outline" className="flex-1">
            <Link href="/dashboard/expenses">Tambah Pengeluaran</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
