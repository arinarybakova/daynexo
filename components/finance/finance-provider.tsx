"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import {
  getFinanceStoreSnapshot,
  getServerFinanceStoreSnapshot,
  subscribeFinanceStore,
  updateFinanceStore,
} from "@/lib/finance-store";
import { createFinanceEntry, type FinanceEntry, type FinanceKind, type FinanceStore } from "@/lib/finance";
import type { AreaName } from "@/lib/tasks";

type FinanceContextValue = {
  store: FinanceStore;
  addEntry: (input: {
    kind: FinanceKind;
    amount: number;
    area: AreaName;
    date: string;
    note: string;
  }) => void;
  removeEntry: (entryId: string) => void;
  setMonthlyBudget: (amount: number | null) => void;
  setSavings: (input: { title: string; target: number | null; current: number }) => void;
};

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const store = useSyncExternalStore(
    subscribeFinanceStore,
    getFinanceStoreSnapshot,
    getServerFinanceStoreSnapshot,
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      store,
      addEntry: (input) => {
        if (!(input.amount > 0) || !input.date) {
          return;
        }

        const entry: FinanceEntry = createFinanceEntry({
          ...input,
          amount: Math.round(input.amount * 100) / 100,
          note: input.note.trim(),
        });
        updateFinanceStore((current) => ({
          ...current,
          entries: [entry, ...current.entries],
        }));
      },
      removeEntry: (entryId) => {
        updateFinanceStore((current) => ({
          ...current,
          entries: current.entries.filter((entry) => entry.id !== entryId),
        }));
      },
      setMonthlyBudget: (amount) => {
        updateFinanceStore((current) => ({
          ...current,
          monthlyBudget: amount && amount > 0 ? amount : null,
        }));
      },
      setSavings: (input) => {
        updateFinanceStore((current) => ({
          ...current,
          savingsTitle: input.title.trim(),
          savingsTarget: input.target && input.target > 0 ? input.target : null,
          savingsCurrent: Math.max(0, input.current),
        }));
      },
    }),
    [store],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error("useFinance must be used within FinanceProvider");
  }
  return context;
}
