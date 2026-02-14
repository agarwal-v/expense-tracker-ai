import { Expense, Category, CATEGORIES } from "@/types";

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

export function formatDate(dateString: string): string {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function getToday(): string {
  return new Date().toISOString().split("T")[0];
}

export function getMonthStart(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split("T")[0];
}

export function getMonthEnd(): string {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split("T")[0];
}

export function getTotalSpending(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getSpendingByCategory(
  expenses: Expense[]
): { category: Category; amount: number; count: number }[] {
  const map = new Map<Category, { amount: number; count: number }>();
  for (const cat of CATEGORIES) {
    map.set(cat, { amount: 0, count: 0 });
  }
  for (const expense of expenses) {
    const entry = map.get(expense.category)!;
    entry.amount += expense.amount;
    entry.count += 1;
  }
  return CATEGORIES.map((category) => ({
    category,
    ...map.get(category)!,
  })).filter((entry) => entry.amount > 0);
}

export function getMonthlySpending(
  expenses: Expense[]
): { month: string; amount: number }[] {
  const map = new Map<string, number>();
  for (const expense of expenses) {
    const month = expense.date.substring(0, 7); // YYYY-MM
    map.set(month, (map.get(month) || 0) + expense.amount);
  }
  const entries = Array.from(map.entries()).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  return entries.map(([month, amount]) => {
    const [year, m] = month.split("-");
    const date = new Date(Number(year), Number(m) - 1);
    const label = date.toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    return { month: label, amount };
  });
}

export function getDailySpending(
  expenses: Expense[],
  days: number = 30
): { date: string; amount: number }[] {
  const now = new Date();
  const result: { date: string; amount: number }[] = [];
  const map = new Map<string, number>();

  for (const expense of expenses) {
    map.set(expense.date, (map.get(expense.date) || 0) + expense.amount);
  }

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    const label = d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
    result.push({ date: label, amount: map.get(key) || 0 });
  }

  return result;
}

export function exportToCSV(expenses: Expense[]): void {
  const headers = ["Date", "Category", "Description", "Amount"];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    `"${e.description.replace(/"/g, '""')}"`,
    e.amount.toFixed(2),
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join(
    "\n"
  );

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `expenses_${getToday()}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export function cn(...classes: (string | boolean | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
