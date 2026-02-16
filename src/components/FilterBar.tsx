"use client";

import { useExpenses } from "@/context/ExpenseContext";
import { CATEGORIES, Category, DatePreset } from "@/types";
import { getDateRangeForPreset, getUniqueCardNames } from "@/lib/utils";
import DatePresetChips from "./DatePresetChips";

export default function FilterBar() {
  const { filters, setFilters, resetFilters, filteredExpenses, expenses } =
    useExpenses();

  const cardNames = getUniqueCardNames(expenses);

  const hasActiveFilters =
    filters.category !== "All" ||
    filters.dateRange.start ||
    filters.dateRange.end ||
    filters.searchQuery ||
    filters.cardName ||
    filters.activePreset;

  function handlePresetSelect(preset: DatePreset) {
    if (preset) {
      const dateRange = getDateRangeForPreset(preset);
      setFilters({ dateRange, activePreset: preset });
    } else {
      setFilters({ dateRange: { start: "", end: "" }, activePreset: "" });
    }
  }

  function handleManualDateChange(field: "start" | "end", value: string) {
    setFilters({
      dateRange: { ...filters.dateRange, [field]: value },
      activePreset: "",
    });
  }

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
          />
        </svg>
        <input
          type="text"
          placeholder="Search expenses..."
          value={filters.searchQuery}
          onChange={(e) => setFilters({ searchQuery: e.target.value })}
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
        />
      </div>

      {/* Date preset chips */}
      <DatePresetChips
        activePreset={filters.activePreset}
        onSelect={handlePresetSelect}
      />

      <div className="flex flex-wrap gap-3">
        {/* Category filter */}
        <select
          value={filters.category}
          onChange={(e) =>
            setFilters({ category: e.target.value as Category | "All" })
          }
          className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Card filter */}
        {cardNames.length > 0 && (
          <select
            value={filters.cardName}
            onChange={(e) => setFilters({ cardName: e.target.value })}
            className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
          >
            <option value="">All Cards</option>
            {cardNames.map((card) => (
              <option key={card} value={card}>
                {card}
              </option>
            ))}
          </select>
        )}

        {/* Date range */}
        <input
          type="date"
          value={filters.dateRange.start}
          onChange={(e) => handleManualDateChange("start", e.target.value)}
          className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
          placeholder="Start date"
        />
        <input
          type="date"
          value={filters.dateRange.end}
          onChange={(e) => handleManualDateChange("end", e.target.value)}
          className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200 focus:border-emerald-400 transition-colors"
          placeholder="End date"
        />

        {hasActiveFilters && (
          <button
            onClick={resetFilters}
            className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
          >
            Clear Filters
          </button>
        )}
      </div>

      {hasActiveFilters && (
        <p className="text-xs text-gray-500">
          Showing {filteredExpenses.length} of {expenses.length} expenses
        </p>
      )}
    </div>
  );
}
