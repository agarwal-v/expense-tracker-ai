export type Category =
  | "Dining"
  | "Groceries"
  | "Transportation"
  | "Entertainment"
  | "Shopping"
  | "Bills"
  | "Housing"
  | "Travel"
  | "Health"
  | "Other";

export const CATEGORIES: Category[] = [
  "Dining",
  "Groceries",
  "Transportation",
  "Entertainment",
  "Shopping",
  "Bills",
  "Housing",
  "Travel",
  "Health",
  "Other",
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Dining: "#f97316",
  Groceries: "#22c55e",
  Transportation: "#3b82f6",
  Entertainment: "#a855f7",
  Shopping: "#ec4899",
  Bills: "#eab308",
  Housing: "#0ea5e9",
  Travel: "#14b8a6",
  Health: "#ef4444",
  Other: "#6b7280",
};

export const CATEGORY_ICONS: Record<Category, string> = {
  Dining: "🍽️",
  Groceries: "🛒",
  Transportation: "🚗",
  Entertainment: "🎬",
  Shopping: "🛍️",
  Bills: "📄",
  Housing: "🏠",
  Travel: "✈️",
  Health: "💊",
  Other: "📌",
};

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  description: string;
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string; // ISO datetime string
  cardName?: string;
}

export interface ExpenseFormData {
  amount: string;
  category: Category;
  description: string;
  date: string;
  cardName?: string;
}

export interface DateRange {
  start: string;
  end: string;
}

export type DatePreset =
  | "today"
  | "yesterday"
  | "thisWeek"
  | "last7Days"
  | "thisMonth"
  | "lastMonth"
  | "last30Days"
  | "";

export type SortField = "date" | "amount" | "card";
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface Filters {
  category: Category | "All";
  dateRange: DateRange;
  searchQuery: string;
  cardName: string;
  activePreset: DatePreset;
}

export interface ParsedTransaction {
  date: string;
  description: string;
  amount: number;
  category: Category;
  included: boolean;
}

export interface PdfImportResult {
  transactions: ParsedTransaction[];
  cardName: string;
}
