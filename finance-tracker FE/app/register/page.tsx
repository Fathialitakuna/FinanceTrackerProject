import { RegisterForm } from "@/components/auth/register-form"
import { Wallet } from "lucide-react"
import Link from "next/link"

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex justify-center">
            <div className="rounded-full bg-primary/10 p-4">
              <Wallet className="h-8 w-8 text-primary" />
            </div>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Daftar Akun</h1>
          <p className="text-muted-foreground">Buat akun untuk mulai mencatat keuangan Anda</p>
        </div>

        <RegisterForm />

        <p className="text-center text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            Masuk di sini
          </Link>
        </p>
      </div>
    </div>
  )
}
