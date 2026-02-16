"use client";

import { DatePreset } from "@/types";
import { cn } from "@/lib/utils";

const PRESETS: { label: string; value: DatePreset }[] = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This Week", value: "thisWeek" },
  { label: "Last 7 Days", value: "last7Days" },
  { label: "This Month", value: "thisMonth" },
  { label: "Last Month", value: "lastMonth" },
  { label: "Last 30 Days", value: "last30Days" },
];

interface DatePresetChipsProps {
  activePreset: DatePreset;
  onSelect: (preset: DatePreset) => void;
}

export default function DatePresetChips({
  activePreset,
  onSelect,
}: DatePresetChipsProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {PRESETS.map(({ label, value }) => (
        <button
          key={value}
          type="button"
          onClick={() => onSelect(activePreset === value ? "" : value)}
          className={cn(
            "px-2.5 py-1 text-xs font-medium rounded-lg transition-colors",
            activePreset === value
              ? "bg-emerald-100 text-emerald-700"
              : "bg-gray-50 text-gray-500 hover:bg-gray-100 hover:text-gray-700"
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
