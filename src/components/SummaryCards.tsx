"use client";

import { useExpenses } from "@/context/ExpenseContext";
import {
  formatCurrency,
  getTotalSpending,
  getSpendingByCategory,
  getMonthStart,
  getMonthEnd,
} from "@/lib/utils";
import { CATEGORY_ICONS } from "@/types";

export default function SummaryCards() {
  const { expenses } = useExpenses();

  const totalSpending = getTotalSpending(expenses);

  const monthStart = getMonthStart();
  const monthEnd = getMonthEnd();
  const monthlyExpenses = expenses.filter(
    (e) => e.date >= monthStart && e.date <= monthEnd
  );
  const monthlySpending = getTotalSpending(monthlyExpenses);

  const categoryBreakdown = getSpendingByCategory(expenses);
  const topCategory = categoryBreakdown.sort((a, b) => b.amount - a.amount)[0];

  const averageExpense =
    expenses.length > 0 ? totalSpending / expenses.length : 0;

  const cards = [
    {
      title: "Total Spending",
      value: formatCurrency(totalSpending),
      subtitle: `${expenses.length} expenses`,
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
          />
        </svg>
      ),
      color: "emerald",
    },
    {
      title: "This Month",
      value: formatCurrency(monthlySpending),
      subtitle: `${monthlyExpenses.length} expenses`,
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
          />
        </svg>
      ),
      color: "blue",
    },
    {
      title: "Average Expense",
      value: formatCurrency(averageExpense),
      subtitle: "per transaction",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M7.5 14.25v2.25m3-4.5v4.5m3-6.75v6.75m3-9v9M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z"
          />
        </svg>
      ),
      color: "purple",
    },
    {
      title: "Top Category",
      value: topCategory
        ? `${CATEGORY_ICONS[topCategory.category]} ${topCategory.category}`
        : "N/A",
      subtitle: topCategory
        ? `${formatCurrency(topCategory.amount)} (${topCategory.count} expenses)`
        : "No expenses yet",
      icon: (
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z"
          />
        </svg>
      ),
      color: "amber",
    },
  ];

  const colorClasses: Record<string, { bg: string; icon: string }> = {
    emerald: { bg: "bg-emerald-50", icon: "text-emerald-600" },
    blue: { bg: "bg-blue-50", icon: "text-blue-600" },
    purple: { bg: "bg-purple-50", icon: "text-purple-600" },
    amber: { bg: "bg-amber-50", icon: "text-amber-600" },
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center gap-3 mb-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                colorClasses[card.color].bg
              } ${colorClasses[card.color].icon}`}
            >
              {card.icon}
            </div>
            <span className="text-sm text-gray-500 font-medium">
              {card.title}
            </span>
          </div>
          <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          <p className="text-xs text-gray-400 mt-1">{card.subtitle}</p>
        </div>
      ))}
    </div>
  );
}
