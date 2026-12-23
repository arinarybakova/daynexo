import { EMPTY_FINANCE, readFinanceStore, writeFinanceStore, type FinanceStore } from "@/lib/finance";

let snapshot: FinanceStore = EMPTY_FINANCE;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeFinanceStore(listener: () => void) {
  if (!hydrated && typeof window !== "undefined") {
    snapshot = readFinanceStore();
    hydrated = true;
  }

  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getFinanceStoreSnapshot() {
  if (!hydrated && typeof window !== "undefined") {
    snapshot = readFinanceStore();
    hydrated = true;
  }

  return snapshot;
}

export function getServerFinanceStoreSnapshot() {
  return EMPTY_FINANCE;
}

export function updateFinanceStore(updater: (current: FinanceStore) => FinanceStore) {
  snapshot = updater(getFinanceStoreSnapshot());
  writeFinanceStore(snapshot);
  emit();
}
