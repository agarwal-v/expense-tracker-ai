import { Expense, Category } from "@/types";
import { v4 as uuidv4 } from "uuid";

const STORAGE_KEY = "expense-tracker-expenses";

function generateSeedData(): Expense[] {
  const now = new Date();
  const entries: { daysAgo: number; amount: number; category: Category; description: string }[] = [
    { daysAgo: 0, amount: 12.50, category: "Dining", description: "Lunch at Chipotle" },
    { daysAgo: 0, amount: 4.75, category: "Dining", description: "Morning coffee - Starbucks" },
    { daysAgo: 1, amount: 45.00, category: "Transportation", description: "Uber to airport" },
    { daysAgo: 1, amount: 89.99, category: "Shopping", description: "Running shoes - Nike" },
    { daysAgo: 2, amount: 15.99, category: "Entertainment", description: "Netflix monthly subscription" },
    { daysAgo: 2, amount: 62.30, category: "Groceries", description: "Grocery run at Trader Joe's" },
    { daysAgo: 3, amount: 120.00, category: "Bills", description: "Electric bill - February" },
    { daysAgo: 3, amount: 9.99, category: "Entertainment", description: "Spotify Premium" },
    { daysAgo: 4, amount: 34.50, category: "Dining", description: "Dinner with friends" },
    { daysAgo: 5, amount: 25.00, category: "Transportation", description: "Gas station fill-up" },
    { daysAgo: 5, amount: 199.00, category: "Shopping", description: "Wireless headphones" },
    { daysAgo: 6, amount: 8.50, category: "Dining", description: "Smoothie bowl" },
    { daysAgo: 7, amount: 75.00, category: "Bills", description: "Internet bill" },
    { daysAgo: 7, amount: 42.00, category: "Entertainment", description: "Movie tickets (2)" },
    { daysAgo: 8, amount: 18.75, category: "Dining", description: "Thai takeout" },
    { daysAgo: 9, amount: 55.00, category: "Transportation", description: "Monthly parking pass" },
    { daysAgo: 10, amount: 29.99, category: "Shopping", description: "Book - Atomic Habits" },
    { daysAgo: 11, amount: 150.00, category: "Bills", description: "Phone bill" },
    { daysAgo: 12, amount: 23.40, category: "Dining", description: "Sushi lunch" },
    { daysAgo: 13, amount: 67.50, category: "Shopping", description: "Winter jacket on sale" },
    { daysAgo: 14, amount: 11.00, category: "Entertainment", description: "iCloud storage plan" },
    { daysAgo: 15, amount: 95.20, category: "Groceries", description: "Weekly groceries" },
    { daysAgo: 17, amount: 35.00, category: "Transportation", description: "Lyft to downtown" },
    { daysAgo: 19, amount: 14.99, category: "Other", description: "Dry cleaning pickup" },
    { daysAgo: 21, amount: 250.00, category: "Housing", description: "Car insurance premium" },
    { daysAgo: 22, amount: 189.00, category: "Travel", description: "Hotel booking - Marriott" },
    { daysAgo: 23, amount: 48.00, category: "Entertainment", description: "Concert tickets" },
    { daysAgo: 24, amount: 45.00, category: "Health", description: "Doctor copay" },
    { daysAgo: 25, amount: 32.00, category: "Dining", description: "Brunch at cafe" },
    { daysAgo: 26, amount: 1200.00, category: "Housing", description: "Monthly rent payment" },
    { daysAgo: 27, amount: 19.99, category: "Other", description: "Haircut" },
    { daysAgo: 28, amount: 85.00, category: "Shopping", description: "Backpack for travel" },
    { daysAgo: 30, amount: 40.00, category: "Transportation", description: "Train tickets roundtrip" },
  ];

  return entries.map((e) => {
    const date = new Date(now);
    date.setDate(date.getDate() - e.daysAgo);
    const dateStr = date.toISOString().split("T")[0];
    return {
      id: uuidv4(),
      amount: e.amount,
      category: e.category,
      description: e.description,
      date: dateStr,
      createdAt: date.toISOString(),
    };
  });
}

export function loadExpenses(): Expense[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      const seed = generateSeedData();
      saveExpenses(seed);
      return seed;
    }
    const expenses = JSON.parse(data) as Expense[];
    // Migrate old "Food" category to "Dining"
    let migrated = false;
    for (const e of expenses) {
      if ((e.category as string) === "Food") {
        e.category = "Dining";
        migrated = true;
      }
    }
    if (migrated) {
      saveExpenses(expenses);
    }
    return expenses;
  } catch {
    return [];
  }
}

export function saveExpenses(expenses: Expense[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
}
