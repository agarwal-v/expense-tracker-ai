"use client";

import { useState, FormEvent, useEffect } from "react";
import { ExpenseFormData, CATEGORIES, CATEGORY_ICONS } from "@/types";
import { getToday } from "@/lib/utils";

interface ExpenseFormProps {
  onSubmit: (data: ExpenseFormData) => void;
  initialData?: ExpenseFormData;
  submitLabel?: string;
}

const emptyForm: ExpenseFormData = {
  amount: "",
  category: "Dining",
  description: "",
  date: getToday(),
  cardName: "",
};

export default function ExpenseForm({
  onSubmit,
  initialData,
  submitLabel = "Add Expense",
}: ExpenseFormProps) {
  const [form, setForm] = useState<ExpenseFormData>(initialData || emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof ExpenseFormData, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ExpenseFormData, boolean>>>({});

  useEffect(() => {
    if (initialData) {
      setForm(initialData);
    }
  }, [initialData]);

  function validate(data: ExpenseFormData): Record<string, string> {
    const errs: Record<string, string> = {};
    const amount = parseFloat(data.amount);
    if (!data.amount || isNaN(amount) || amount <= 0) {
      errs.amount = "Enter a valid amount greater than 0";
    }
    if (amount > 1_000_000) {
      errs.amount = "Amount cannot exceed $1,000,000";
    }
    if (!data.description.trim()) {
      errs.description = "Description is required";
    }
    if (data.description.trim().length > 200) {
      errs.description = "Description must be under 200 characters";
    }
    if (!data.date) {
      errs.date = "Date is required";
    }
    return errs;
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setTouched({ amount: true, description: true, date: true, category: true });
      return;
    }
    onSubmit(form);
    if (!initialData) {
      setForm({ ...emptyForm, date: getToday() });
      setErrors({});
      setTouched({});
    }
  }

  function handleBlur(field: keyof ExpenseFormData) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const validationErrors = validate(form);
    setErrors((prev) => ({
      ...prev,
      [field]: validationErrors[field] || undefined,
    }));
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Amount */}
      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Amount
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">
            $
          </span>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            onBlur={() => handleBlur("amount")}
            className={`w-full pl-7 pr-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors ${
              touched.amount && errors.amount
                ? "border-red-300 focus:ring-red-200"
                : "border-gray-200 focus:ring-emerald-200 focus:border-emerald-400"
            }`}
          />
        </div>
        {touched.amount && errors.amount && (
          <p className="text-red-500 text-xs mt-1">{errors.amount}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Category
        </label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setForm({ ...form, category: cat })}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                form.category === cat
                  ? "bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500 ring-offset-1"
                  : "bg-gray-50 text-gray-600 hover:bg-gray-100"
              }`}
            >
              <span>{CATEGORY_ICONS[cat]}</span>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Description
        </label>
        <input
          id="description"
          type="text"
          placeholder="What did you spend on?"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          onBlur={() => handleBlur("description")}
          className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors ${
            touched.description && errors.description
              ? "border-red-300 focus:ring-red-200"
              : "border-gray-200 focus:ring-emerald-200 focus:border-emerald-400"
          }`}
        />
        {touched.description && errors.description && (
          <p className="text-red-500 text-xs mt-1">{errors.description}</p>
        )}
      </div>

      {/* Date */}
      <div>
        <label
          htmlFor="date"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Date
        </label>
        <input
          id="date"
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          onBlur={() => handleBlur("date")}
          className={`w-full px-4 py-2.5 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-colors ${
            touched.date && errors.date
              ? "border-red-300 focus:ring-red-200"
              : "border-gray-200 focus:ring-emerald-200 focus:border-emerald-400"
          }`}
        />
        {touched.date && errors.date && (
          <p className="text-red-500 text-xs mt-1">{errors.date}</p>
        )}
      </div>

      {/* Card Name (optional) */}
      <div>
        <label
          htmlFor="cardName"
          className="block text-sm font-medium text-gray-700 mb-1"
        >
          Card <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          id="cardName"
          type="text"
          placeholder="e.g., Chase Sapphire"
          value={form.cardName || ""}
          onChange={(e) => setForm({ ...form, cardName: e.target.value })}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
        />
      </div>

      <button
        type="submit"
        className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:from-emerald-600 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-300 transition-all text-sm shadow-sm"
      >
        {submitLabel}
      </button>
    </form>
  );
}
