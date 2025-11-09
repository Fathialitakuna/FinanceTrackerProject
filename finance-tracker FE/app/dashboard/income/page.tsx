import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { IncomeTracker } from "@/components/income/income-tracker"

export default function IncomePage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        <IncomeTracker />
      </main>
    </div>
  )
}
