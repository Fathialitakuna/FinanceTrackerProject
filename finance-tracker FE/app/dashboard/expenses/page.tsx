import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { ExpenseTracker } from "@/components/expenses/expense-tracker"

export default function ExpensesPage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="container mx-auto p-4 md:p-6 lg:p-8 max-w-7xl">
        <ExpenseTracker />
      </main>
    </div>
  )
}
