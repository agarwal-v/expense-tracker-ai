"use client";

import { ReactNode } from "react";
import { ExpenseProvider } from "@/context/ExpenseContext";
import Header from "./Header";

export default function ClientLayout({ children }: { children: ReactNode }) {
  return (
    <ExpenseProvider>
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </ExpenseProvider>
  );
}
