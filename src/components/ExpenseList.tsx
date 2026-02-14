"use client";

import { useState } from "react";
import { useExpenses } from "@/context/ExpenseContext";
import { Expense, ExpenseFormData } from "@/types";
import ExpenseItem from "./ExpenseItem";
import ExpenseForm from "./ExpenseForm";
import FilterBar from "./FilterBar";
import Modal from "./Modal";
import { exportToCSV, formatCurrency, getTotalSpending } from "@/lib/utils";

export default function ExpenseList() {
  const { filteredExpenses, updateExpense, deleteExpense } = useExpenses();
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  function handleEdit(expense: Expense) {
    setEditingExpense(expense);
  }

  function handleEditSubmit(data: ExpenseFormData) {
    if (editingExpense) {
      updateExpense(editingExpense.id, data);
      setEditingExpense(null);
    }
  }

  function handleDeleteClick(id: string) {
    setDeleteConfirm(id);
  }

  function handleDeleteConfirm() {
    if (deleteConfirm) {
      deleteExpense(deleteConfirm);
      setDeleteConfirm(null);
    }
  }

  const sorted = [...filteredExpenses].sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">
          Expenses
          {filteredExpenses.length > 0 && (
            <span className="text-sm font-normal text-gray-400 ml-2">
              ({filteredExpenses.length} total &middot;{" "}
              {formatCurrency(getTotalSpending(filteredExpenses))})
            </span>
          )}
        </h2>
        {filteredExpenses.length > 0 && (
          <button
            onClick={() => exportToCSV(filteredExpenses)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              className="w-3.5 h-3.5"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
              />
            </svg>
            Export CSV
          </button>
        )}
      </div>

      <FilterBar />

      {sorted.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-gray-300"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
              />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">No expenses found</p>
          <p className="text-gray-400 text-sm mt-1">
            Add your first expense to get started
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((expense) => (
            <ExpenseItem
              key={expense.id}
              expense={expense}
              onEdit={handleEdit}
              onDelete={handleDeleteClick}
            />
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingExpense}
        onClose={() => setEditingExpense(null)}
        title="Edit Expense"
      >
        {editingExpense && (
          <ExpenseForm
            onSubmit={handleEditSubmit}
            initialData={{
              amount: editingExpense.amount.toString(),
              category: editingExpense.category,
              description: editingExpense.description,
              date: editingExpense.date,
            }}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Expense"
      >
        <p className="text-sm text-gray-600 mb-6">
          Are you sure you want to delete this expense? This action cannot be
          undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setDeleteConfirm(null)}
            className="flex-1 py-2.5 border border-gray-200 text-gray-700 font-medium rounded-xl hover:bg-gray-50 transition-colors text-sm"
          >
            Cancel
          </button>
          <button
            onClick={handleDeleteConfirm}
            className="flex-1 py-2.5 bg-red-600 text-white font-medium rounded-xl hover:bg-red-700 transition-colors text-sm"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
}
