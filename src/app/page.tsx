"use client";

import SummaryCards from "@/components/SummaryCards";
import SpendingChart from "@/components/SpendingChart";
import RecentExpenses from "@/components/RecentExpenses";
import ExpenseForm from "@/components/ExpenseForm";

export default function DashboardPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500 mt-1">
          Overview of your spending and recent activity
        </p>
      </div>

      <div className="space-y-6">
        <SummaryCards />
        <SpendingChart />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ExpenseForm />
          <RecentExpenses />
        </div>
      </div>
    </div>
  );
}
