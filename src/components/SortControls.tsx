"use client";

import { SortConfig, SortField } from "@/types";
import { cn } from "@/lib/utils";

const SORT_OPTIONS: { field: SortField; label: string }[] = [
  { field: "date", label: "Date" },
  { field: "amount", label: "Amount" },
  { field: "card", label: "Card" },
];

interface SortControlsProps {
  sortConfig: SortConfig;
  onSort: (config: SortConfig) => void;
}

export default function SortControls({ sortConfig, onSort }: SortControlsProps) {
  function handleClick(field: SortField) {
    if (sortConfig.field === field) {
      onSort({
        field,
        direction: sortConfig.direction === "desc" ? "asc" : "desc",
      });
    } else {
      onSort({ field, direction: "desc" });
    }
  }

  return (
    <div className="flex items-center gap-1.5">
      <span className="text-xs text-gray-400 mr-1">Sort:</span>
      {SORT_OPTIONS.map(({ field, label }) => (
        <button
          key={field}
          type="button"
          onClick={() => handleClick(field)}
          className={cn(
            "flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg transition-colors",
            sortConfig.field === field
              ? "bg-emerald-100 text-emerald-700"
              : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          )}
        >
          {label}
          {sortConfig.field === field && (
            <svg
              className={cn(
                "w-3 h-3 transition-transform",
                sortConfig.direction === "asc" && "rotate-180"
              )}
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3"
              />
            </svg>
          )}
        </button>
      ))}
    </div>
  );
}
