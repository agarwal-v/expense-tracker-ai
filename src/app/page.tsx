"use client";

import { useState } from "react";
import { useExpenses } from "@/context/ExpenseContext";
import SummaryCards from "@/components/SummaryCards";
import SpendingCharts from "@/components/SpendingCharts";
import RecentExpenses from "@/components/RecentExpenses";
import ExpenseForm from "@/components/ExpenseForm";
import Modal from "@/components/Modal";
import { ExpenseFormData } from "@/types";

export default function DashboardPage() {
  const { addExpense, isLoaded } = useExpenses();
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function handleAdd(data: ExpenseFormData) {
    addExpense(data);
    setShowAddModal(false);
    setToast("Expense added successfully!");
    setTimeout(() => setToast(null), 3000);
  }

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track your spending at a glance
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:from-emerald-600 hover:to-teal-700 transition-all text-sm shadow-sm"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 4.5v15m7.5-7.5h-15"
            />
          </svg>
          Add Expense
        </button>
      </div>

      <SummaryCards />
      <SpendingCharts />
      <RecentExpenses />

      {/* Add Expense Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Expense"
      >
        <ExpenseForm onSubmit={handleAdd} />
      </Modal>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium flex items-center gap-2 z-50">
          <svg
            className="w-4 h-4 text-emerald-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m4.5 12.75 6 6 9-13.5"
            />
          </svg>
          {toast}
        </div>
      )}
    </div>
  );
}
