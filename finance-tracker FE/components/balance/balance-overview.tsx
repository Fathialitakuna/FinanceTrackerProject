"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft, TrendingUp, TrendingDown, Wallet } from "lucide-react"
import Link from "next/link"
import { BalanceChart } from "./balance-chart"
import { MonthlyComparison } from "./monthly-comparison"

// Data dummy untuk demo
const dummyData = {
  currentBalance: 15750000,
  totalIncome: 25000000,
  totalExpense: 9250000,
  monthlyData: [
    { month: "Jul", income: 8000000, expense: 6500000 },
    { month: "Agu", income: 8500000, expense: 7000000 },
    { month: "Sep", income: 9000000, expense: 7200000 },
    { month: "Okt", income: 8200000, expense: 6800000 },
    { month: "Nov", income: 9500000, expense: 8000000 },
    { month: "Des", income: 10000000, expense: 8500000 },
  ],
}

export function BalanceOverview() {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const savingsRate = ((dummyData.totalIncome - dummyData.totalExpense) / dummyData.totalIncome) * 100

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
          <p className="text-muted-foreground">Ringkasan lengkap keuangan Anda</p>
        </div>
      </div>

      {/* Current Balance Card */}
      <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-primary-foreground/90">
            <Wallet className="h-5 w-5" />
            Saldo Saat Ini
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-4xl font-bold mb-2">{formatCurrency(dummyData.currentBalance)}</div>
          <p className="text-sm text-primary-foreground/80">
            Tingkat tabungan: {savingsRate.toFixed(1)}% dari pemasukan
          </p>
        </CardContent>
      </Card>

      {/* Income vs Expense Summary */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pemasukan</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{formatCurrency(dummyData.totalIncome)}</div>
            <p className="text-xs text-muted-foreground mt-1">Bulan ini</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pengeluaran</CardTitle>
            <TrendingDown className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{formatCurrency(dummyData.totalExpense)}</div>
            <p className="text-xs text-muted-foreground mt-1">Bulan ini</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <BalanceChart data={dummyData.monthlyData} />
        <MonthlyComparison income={dummyData.totalIncome} expense={dummyData.totalExpense} />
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
          <Button asChild variant="outline" className="flex-1 bg-transparent">
            <Link href="/dashboard/expenses">Tambah Pengeluaran</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
