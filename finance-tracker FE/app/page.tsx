import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Wallet } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <div className="flex justify-center">
          <div className="rounded-full bg-primary/10 p-6">
            <Wallet className="h-12 w-12 text-primary" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl font-bold tracking-tight text-balance">Kelola Keuangan Anda</h1>
          <p className="text-lg text-muted-foreground text-pretty">
            Catat pemasukan dan pengeluaran dengan mudah. Pantau saldo Anda secara real-time.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <Button asChild size="lg" className="w-full">
            <Link href="/login">Masuk</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="w-full bg-transparent">
            <Link href="/register">Daftar Akun Baru</Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
