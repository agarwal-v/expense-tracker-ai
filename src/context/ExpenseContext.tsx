"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";
import { v4 as uuidv4 } from "uuid";
import { Expense, ExpenseFormData, Filters, SortConfig } from "@/types";
import { loadExpenses, saveExpenses } from "@/lib/storage";

type Action =
  | { type: "SET_EXPENSES"; payload: Expense[] }
  | { type: "ADD_EXPENSE"; payload: Expense }
  | { type: "ADD_EXPENSES_BULK"; payload: Expense[] }
  | { type: "UPDATE_EXPENSE"; payload: Expense }
  | { type: "DELETE_EXPENSE"; payload: string };

function expenseReducer(state: Expense[], action: Action): Expense[] {
  switch (action.type) {
    case "SET_EXPENSES":
      return action.payload;
    case "ADD_EXPENSE":
      return [action.payload, ...state];
    case "ADD_EXPENSES_BULK":
      return [...action.payload, ...state];
    case "UPDATE_EXPENSE":
      return state.map((e) =>
        e.id === action.payload.id ? action.payload : e
      );
    case "DELETE_EXPENSE":
      return state.filter((e) => e.id !== action.payload);
    default:
      return state;
  }
}

interface ExpenseContextType {
  expenses: Expense[];
  filters: Filters;
  filteredExpenses: Expense[];
  isLoaded: boolean;
  sortConfig: SortConfig;
  addExpense: (data: ExpenseFormData) => void;
  addExpensesBulk: (expenses: Expense[]) => void;
  updateExpense: (id: string, data: ExpenseFormData) => void;
  deleteExpense: (id: string) => void;
  setFilters: (filters: Partial<Filters>) => void;
  resetFilters: () => void;
  setSortConfig: (config: SortConfig) => void;
}

const ExpenseContext = createContext<ExpenseContextType | null>(null);

const defaultFilters: Filters = {
  category: "All",
  dateRange: { start: "", end: "" },
  searchQuery: "",
  cardName: "",
  activePreset: "",
};

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, dispatch] = useReducer(expenseReducer, []);
  const [filters, setFiltersState] = useState<Filters>(defaultFilters);
  const [isLoaded, setIsLoaded] = useState(false);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    field: "date",
    direction: "desc",
  });

  useEffect(() => {
    const loaded = loadExpenses();
    dispatch({ type: "SET_EXPENSES", payload: loaded });
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveExpenses(expenses);
    }
  }, [expenses, isLoaded]);

  const addExpense = useCallback((data: ExpenseFormData) => {
    const expense: Expense = {
      id: uuidv4(),
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date,
      createdAt: new Date().toISOString(),
      cardName: data.cardName?.trim() || undefined,
    };
    dispatch({ type: "ADD_EXPENSE", payload: expense });
  }, []);

  const addExpensesBulk = useCallback((newExpenses: Expense[]) => {
    dispatch({ type: "ADD_EXPENSES_BULK", payload: newExpenses });
  }, []);

  const updateExpense = useCallback((id: string, data: ExpenseFormData) => {
    const expense: Expense = {
      id,
      amount: parseFloat(data.amount),
      category: data.category,
      description: data.description.trim(),
      date: data.date,
      createdAt: new Date().toISOString(),
      cardName: data.cardName?.trim() || undefined,
    };
    dispatch({ type: "UPDATE_EXPENSE", payload: expense });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    dispatch({ type: "DELETE_EXPENSE", payload: id });
  }, []);

  const setFilters = useCallback((partial: Partial<Filters>) => {
    setFiltersState((prev) => ({ ...prev, ...partial }));
  }, []);

  const resetFilters = useCallback(() => {
    setFiltersState(defaultFilters);
  }, []);

  const filteredExpenses = expenses.filter((expense) => {
    if (
      filters.category !== "All" &&
      expense.category !== filters.category
    ) {
      return false;
    }
    if (filters.dateRange.start && expense.date < filters.dateRange.start) {
      return false;
    }
    if (filters.dateRange.end && expense.date > filters.dateRange.end) {
      return false;
    }
    if (filters.cardName && expense.cardName !== filters.cardName) {
      return false;
    }
    if (filters.searchQuery) {
      const query = filters.searchQuery.toLowerCase();
      return (
        expense.description.toLowerCase().includes(query) ||
        expense.category.toLowerCase().includes(query) ||
        (expense.cardName?.toLowerCase().includes(query) ?? false)
      );
    }
    return true;
  });

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        filters,
        filteredExpenses,
        isLoaded,
        sortConfig,
        addExpense,
        addExpensesBulk,
        updateExpense,
        deleteExpense,
        setFilters,
        resetFilters,
        setSortConfig,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
}
