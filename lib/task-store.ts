import {
  EMPTY_STORE,
  LEGACY_TASK_STORE_KEY,
  TASK_STORE_KEY,
  readStore,
  writeStore,
  type TaskStore,
} from "@/lib/tasks";

let snapshot: TaskStore = EMPTY_STORE;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeTaskStore(listener: () => void) {
  if (!hydrated && typeof window !== "undefined") {
    snapshot = readStore();
    hydrated = true;
  }

  listeners.add(listener);

  function onStorage(event: StorageEvent) {
    if (event.key === TASK_STORE_KEY || event.key === LEGACY_TASK_STORE_KEY) {
      snapshot = readStore();
      emit();
    }
  }

  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getTaskStoreSnapshot() {
  return snapshot;
}

export function getServerTaskStoreSnapshot() {
  return EMPTY_STORE;
}

export function updateTaskStore(updater: (current: TaskStore) => TaskStore) {
  snapshot = updater(hydrated ? snapshot : readStore());
  hydrated = true;
  writeStore(snapshot);
  emit();
}
