import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval, subMonths } from "date-fns";
import { Expense, ExpenseFilters, MonthlySpending, CategorySpending, Category } from "@/types/expense";
import { CATEGORY_COLORS } from "./constants";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return format(parseISO(dateString), "MMM dd, yyyy");
}

export function formatDateShort(dateString: string): string {
  return format(parseISO(dateString), "MM/dd/yyyy");
}

export function getTodayString(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function getMonthStart(): string {
  return format(startOfMonth(new Date()), "yyyy-MM-dd");
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter((expense) => {
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesDescription = expense.description.toLowerCase().includes(searchLower);
      const matchesCategory = expense.category.toLowerCase().includes(searchLower);
      if (!matchesDescription && !matchesCategory) return false;
    }

    if (filters.category !== "All" && expense.category !== filters.category) {
      return false;
    }

    if (filters.dateFrom) {
      const from = parseISO(filters.dateFrom);
      const expenseDate = parseISO(expense.date);
      if (expenseDate < from) return false;
    }

    if (filters.dateTo) {
      const to = parseISO(filters.dateTo);
      const expenseDate = parseISO(expense.date);
      if (expenseDate > to) return false;
    }

    return true;
  });
}

export function calculateTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function calculateMonthlySpending(expenses: Expense[]): number {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  return expenses
    .filter((e) => {
      const date = parseISO(e.date);
      return isWithinInterval(date, { start: monthStart, end: monthEnd });
    })
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getMonthlyTrend(expenses: Expense[], months: number = 6): MonthlySpending[] {
  const result: MonthlySpending[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const monthDate = subMonths(now, i);
    const monthStart_ = startOfMonth(monthDate);
    const monthEnd_ = endOfMonth(monthDate);
    const monthLabel = format(monthDate, "MMM yyyy");

    const total = expenses
      .filter((e) => {
        const date = parseISO(e.date);
        return isWithinInterval(date, { start: monthStart_, end: monthEnd_ });
      })
      .reduce((sum, e) => sum + e.amount, 0);

    result.push({ month: monthLabel, total });
  }

  return result;
}

export function getCategoryBreakdown(expenses: Expense[]): CategorySpending[] {
  const totals: Partial<Record<Category, number>> = {};
  const grandTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  for (const expense of expenses) {
    totals[expense.category] = (totals[expense.category] || 0) + expense.amount;
  }

  return Object.entries(totals)
    .map(([category, total]) => ({
      category: category as Category,
      total: total!,
      percentage: grandTotal > 0 ? (total! / grandTotal) * 100 : 0,
      color: CATEGORY_COLORS[category as Category],
    }))
    .sort((a, b) => b.total - a.total);
}

export function getAverageExpense(expenses: Expense[]): number {
  if (expenses.length === 0) return 0;
  return calculateTotalSpending(expenses) / expenses.length;
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);

  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `expenses_${format(new Date(), "yyyy-MM-dd")}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function validateExpenseForm(data: {
  amount: string;
  description: string;
  date: string;
  category: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!data.amount || isNaN(Number(data.amount)) || Number(data.amount) <= 0) {
    errors.amount = "Please enter a valid amount greater than 0";
  }
  if (Number(data.amount) > 999999.99) {
    errors.amount = "Amount cannot exceed $999,999.99";
  }
  if (!data.description.trim()) {
    errors.description = "Description is required";
  }
  if (data.description.trim().length > 200) {
    errors.description = "Description must be under 200 characters";
  }
  if (!data.date) {
    errors.date = "Date is required";
  }
  if (!data.category) {
    errors.category = "Category is required";
  }

  return errors;
}
