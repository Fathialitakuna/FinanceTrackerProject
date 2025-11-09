import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { BalanceOverview } from "@/components/balance/balance-overview"

export default function BalancePage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        <BalanceOverview />
      </main>
    </div>
  )
}
