"use client";

import { useExpenses } from "@/context/ExpenseContext";
import { formatCurrency, formatDate } from "@/lib/utils";
import { CATEGORY_ICONS, CATEGORY_COLORS } from "@/types";
import Link from "next/link";

export default function RecentExpenses() {
  const { expenses } = useExpenses();

  const recent = [...expenses]
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    )
    .slice(0, 5);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900">
          Recent Expenses
        </h3>
        <Link
          href="/expenses"
          className="text-xs text-emerald-600 hover:text-emerald-700 font-medium"
        >
          View All
        </Link>
      </div>

      {recent.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-sm text-gray-400">No expenses yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {recent.map((expense) => (
            <div
              key={expense.id}
              className="flex items-center gap-3"
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                style={{
                  backgroundColor:
                    CATEGORY_COLORS[expense.category] + "15",
                }}
              >
                {CATEGORY_ICONS[expense.category]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {expense.description}
                </p>
                <div className="flex items-center gap-1.5">
                  <p className="text-xs text-gray-400">
                    {formatDate(expense.date)}
                  </p>
                  {expense.cardName && (
                    <span className="text-xs font-medium px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-600">
                      {expense.cardName}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-900 shrink-0">
                {formatCurrency(expense.amount)}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
