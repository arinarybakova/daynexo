import { createId, type AreaName } from "@/lib/tasks";

export const FINANCE_STORE_KEY = "daynexo.finance.v1";

export type FinanceKind = "expense" | "income";

export type FinanceEntry = {
  id: string;
  kind: FinanceKind;
  amount: number;
  area: AreaName;
  date: string;
  note: string;
  createdAt: string;
};

export type FinanceStore = {
  currency: "EUR";
  monthlyBudget: number | null;
  savingsTitle: string;
  savingsTarget: number | null;
  savingsCurrent: number;
  entries: FinanceEntry[];
};

export const EMPTY_FINANCE: FinanceStore = {
  currency: "EUR",
  monthlyBudget: null,
  savingsTitle: "",
  savingsTarget: null,
  savingsCurrent: 0,
  entries: [],
};

export function readFinanceStore(): FinanceStore {
  if (typeof window === "undefined") {
    return EMPTY_FINANCE;
  }

  try {
    const raw = window.localStorage.getItem(FINANCE_STORE_KEY);
    if (!raw) {
      return EMPTY_FINANCE;
    }

    const parsed = JSON.parse(raw) as Partial<FinanceStore>;
    return {
      currency: "EUR",
      monthlyBudget:
        typeof parsed.monthlyBudget === "number" && parsed.monthlyBudget > 0
          ? parsed.monthlyBudget
          : null,
      savingsTitle: typeof parsed.savingsTitle === "string" ? parsed.savingsTitle : "",
      savingsTarget:
        typeof parsed.savingsTarget === "number" && parsed.savingsTarget > 0
          ? parsed.savingsTarget
          : null,
      savingsCurrent:
        typeof parsed.savingsCurrent === "number" && parsed.savingsCurrent > 0
          ? parsed.savingsCurrent
          : 0,
      entries: Array.isArray(parsed.entries)
        ? parsed.entries.filter(
            (entry): entry is FinanceEntry =>
              Boolean(entry && typeof entry === "object" && typeof entry.id === "string"),
          )
        : [],
    };
  } catch {
    return EMPTY_FINANCE;
  }
}

export function writeFinanceStore(store: FinanceStore) {
  window.localStorage.setItem(FINANCE_STORE_KEY, JSON.stringify(store));
}

export function createFinanceEntry(input: Omit<FinanceEntry, "id" | "createdAt">): FinanceEntry {
  return {
    ...input,
    id: createId(),
    createdAt: new Date().toISOString(),
  };
}

export function formatMoney(amount: number, currency = "EUR") {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function monthEntries(store: FinanceStore, month: string) {
  return store.entries.filter((entry) => entry.date.slice(0, 7) === month);
}

export function monthTotals(store: FinanceStore, month: string) {
  const entries = monthEntries(store, month);
  const expenses = entries
    .filter((entry) => entry.kind === "expense")
    .reduce((sum, entry) => sum + entry.amount, 0);
  const income = entries
    .filter((entry) => entry.kind === "income")
    .reduce((sum, entry) => sum + entry.amount, 0);

  return { expenses, income, net: income - expenses };
}
