"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Wallet, Moon, Sun, User } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

export function DashboardHeader() {
  const router = useRouter()
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem("token")
    router.push("/login")
  }

  return (
    <header className="border-b bg-card">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
        <div className="flex h-16 items-center justify-between gap-8">
          {/* Logo and title */}
          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="rounded-full bg-primary/10 p-2">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <h1 className="text-lg font-bold whitespace-nowrap">Pencatatan Keuangan</h1>
          </div>

          {/* Navigation tabs - centered */}
          <nav className="flex gap-1 flex-1 justify-center">
            <Button
              variant="ghost"
              className="rounded-none border-b-2 border-transparent hover:border-primary h-16 px-4"
              onClick={() => router.push("/dashboard")}
            >
              Dashboard
            </Button>
            <Button
              variant="ghost"
              className="rounded-none border-b-2 border-transparent hover:border-primary h-16 px-4"
              onClick={() => router.push("/dashboard/income")}
            >
              Pemasukan
            </Button>
            <Button
              variant="ghost"
              className="rounded-none border-b-2 border-transparent hover:border-primary h-16 px-4"
              onClick={() => router.push("/dashboard/expenses")}
            >
              Pengeluaran
            </Button>
             <Button
              variant="ghost"
              className="rounded-none border-b-2 border-transparent hover:border-primary h-16 px-4"
              onClick={() => router.push("/dashboard/category")}
            >
              Kategori
            </Button>
            <Button
              variant="ghost"
              className="rounded-none border-b-2 border-transparent hover:border-primary h-16 px-4"
              onClick={() => router.push("/dashboard/scheduler")}
            >
              Jadwal Otomatis
            </Button>
          </nav>

          {/* User menu and theme toggle */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {mounted && (
              <Button variant="ghost" size="icon" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                <span className="sr-only">Toggle theme</span>
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                  <span className="sr-only">Account menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => router.push("/account")}>Akun Saya</DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                  Keluar
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  )
}
