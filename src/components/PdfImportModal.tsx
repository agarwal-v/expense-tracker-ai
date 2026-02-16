"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { ParsedTransaction, CATEGORIES, Category, Expense } from "@/types";
import { useExpenses } from "@/context/ExpenseContext";
import { parsePdf } from "@/lib/pdfParser";
import { formatCurrency } from "@/lib/utils";

type Step = "upload" | "parsing" | "review";

interface PdfImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PdfImportModal({ isOpen, onClose }: PdfImportModalProps) {
  const { addExpensesBulk } = useExpenses();
  const [step, setStep] = useState<Step>("upload");
  const [transactions, setTransactions] = useState<ParsedTransaction[]>([]);
  const [cardName, setCardName] = useState("");
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const reset = useCallback(() => {
    setStep("upload");
    setTransactions([]);
    setCardName("");
    setError("");
    setToast("");
  }, []);

  function handleClose() {
    reset();
    onClose();
  }

  async function handleFile(file: File) {
    if (file.type !== "application/pdf") {
      setError("Please select a PDF file.");
      return;
    }
    setError("");
    setStep("parsing");

    try {
      const result = await parsePdf(file);
      setTransactions(result.transactions);
      setCardName(result.cardName);

      if (result.transactions.length === 0) {
        setError(
          "No transactions found in this PDF. The file may not be a credit card statement, or the format is not recognized."
        );
        setStep("upload");
        return;
      }

      setStep("review");
    } catch (err) {
      console.error("PDF parse error:", err);
      setError("Failed to parse PDF. Please try a different file.");
      setStep("upload");
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  function toggleTransaction(index: number) {
    setTransactions((prev) =>
      prev.map((t, i) =>
        i === index ? { ...t, included: !t.included } : t
      )
    );
  }

  function updateCategory(index: number, category: Category) {
    setTransactions((prev) =>
      prev.map((t, i) => (i === index ? { ...t, category } : t))
    );
  }

  function handleImport() {
    const included = transactions.filter((t) => t.included);
    if (included.length === 0) return;

    const expenses: Expense[] = included.map((t) => ({
      id: uuidv4(),
      amount: t.amount,
      category: t.category,
      description: t.description,
      date: t.date,
      createdAt: new Date().toISOString(),
      cardName: cardName || undefined,
    }));

    addExpensesBulk(expenses);

    const message = cardName
      ? `Successfully imported ${included.length} expenses from ${cardName}`
      : `Successfully imported ${included.length} expenses`;
    setToast(message);

    setTimeout(() => {
      handleClose();
    }, 2000);
  }

  const includedCount = transactions.filter((t) => t.included).length;
  const includedTotal = transactions
    .filter((t) => t.included)
    .reduce((sum, t) => sum + t.amount, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100 shrink-0">
          <h2 className="text-lg font-semibold text-gray-900">
            Import PDF Statement
          </h2>
          <button
            onClick={handleClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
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
                d="M6 18 18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Toast */}
          {toast && (
            <div className="mb-4 p-3 bg-emerald-50 text-emerald-700 text-sm rounded-xl font-medium">
              {toast}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-xl">
              {error}
            </div>
          )}

          {/* Upload Step */}
          {step === "upload" && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className="border-2 border-dashed border-gray-200 rounded-xl p-12 text-center hover:border-emerald-300 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg
                className="w-12 h-12 text-gray-300 mx-auto mb-4"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m6.75 12-3-3m0 0-3 3m3-3v6m-1.5-15H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
                />
              </svg>
              <p className="text-gray-600 font-medium mb-1">
                Drop your PDF statement here
              </p>
              <p className="text-gray-400 text-sm">
                or click to select a file
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                onChange={handleFileInput}
                className="hidden"
              />
            </div>
          )}

          {/* Parsing Step */}
          {step === "parsing" && (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600 font-medium">
                Parsing your statement...
              </p>
              <p className="text-gray-400 text-sm mt-1">
                Extracting transactions and detecting card type
              </p>
            </div>
          )}

          {/* Review Step */}
          {step === "review" && (
            <div className="space-y-4">
              {/* Card name input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Card Name
                </label>
                <input
                  type="text"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="e.g., Chase Sapphire"
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
                />
              </div>

              {/* Summary */}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">
                  {includedCount} of {transactions.length} transactions selected
                </span>
                <span className="font-semibold text-gray-900">
                  Total: {formatCurrency(includedTotal)}
                </span>
              </div>

              {/* Transaction table */}
              <div className="border border-gray-200 rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-gray-50 text-left">
                      <th className="px-3 py-2 font-medium text-gray-500 w-8"></th>
                      <th className="px-3 py-2 font-medium text-gray-500">Date</th>
                      <th className="px-3 py-2 font-medium text-gray-500">Description</th>
                      <th className="px-3 py-2 font-medium text-gray-500">Category</th>
                      <th className="px-3 py-2 font-medium text-gray-500 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t, i) => (
                      <tr
                        key={i}
                        className={`border-t border-gray-100 ${
                          !t.included ? "opacity-40" : ""
                        }`}
                      >
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={t.included}
                            onChange={() => toggleTransaction(i)}
                            className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                          />
                        </td>
                        <td className="px-3 py-2 text-gray-600 whitespace-nowrap">
                          {t.date}
                        </td>
                        <td className="px-3 py-2 text-gray-900 max-w-[200px] truncate">
                          {t.description}
                        </td>
                        <td className="px-3 py-2">
                          <select
                            value={t.category}
                            onChange={(e) =>
                              updateCategory(i, e.target.value as Category)
                            }
                            className="text-xs px-2 py-1 border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-300"
                          >
                            {CATEGORIES.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-3 py-2 text-right font-medium text-gray-900 whitespace-nowrap">
                          {formatCurrency(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Import button */}
              <button
                onClick={handleImport}
                disabled={includedCount === 0}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-xl hover:from-emerald-600 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-emerald-300 transition-all text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Import {includedCount} Transaction{includedCount !== 1 ? "s" : ""}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
