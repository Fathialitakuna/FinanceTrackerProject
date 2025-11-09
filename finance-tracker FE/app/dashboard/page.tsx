import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { FinancialOverview } from "@/components/dashboard/financial-overview"

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        <FinancialOverview />
      </main>
    </div>
  )
}
