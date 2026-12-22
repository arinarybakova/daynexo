import { toLocalDate } from "@/lib/dates";
import { withEvaluatedBadges } from "@/lib/habits";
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
let toastBadgeId: string | null = null;
const listeners = new Set<() => void>();
const toastListeners = new Set<() => void>();

function newlyUnlockedBadgeId(before: TaskStore, after: TaskStore): string | null {
  const known = new Set(before.badges.map((badge) => badge.id));
  return after.badges.find((badge) => !known.has(badge.id))?.id ?? null;
}

function emit() {
  listeners.forEach((listener) => listener());
}

function emitToast() {
  toastListeners.forEach((listener) => listener());
}

export function subscribeTaskStore(listener: () => void) {
  if (!hydrated && typeof window !== "undefined") {
    const loaded = readStore();
    snapshot = withEvaluatedBadges(loaded, toLocalDate());
    if (snapshot.badges.length !== loaded.badges.length) {
      writeStore(snapshot);
    }
    hydrated = true;
  }

  listeners.add(listener);

  function onStorage(event: StorageEvent) {
    if (event.key === TASK_STORE_KEY || event.key === LEGACY_TASK_STORE_KEY) {
      snapshot = withEvaluatedBadges(readStore(), toLocalDate());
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

export function subscribeBadgeToast(listener: () => void) {
  toastListeners.add(listener);
  return () => {
    toastListeners.delete(listener);
  };
}

export function getBadgeToastSnapshot() {
  return toastBadgeId;
}

export function getServerBadgeToastSnapshot() {
  return null;
}

export function clearBadgeToast() {
  toastBadgeId = null;
  emitToast();
}

export function updateTaskStore(updater: (current: TaskStore) => TaskStore) {
  const current = hydrated ? snapshot : readStore();
  const next = updater(current);
  snapshot = withEvaluatedBadges(next, toLocalDate());
  const unlocked = newlyUnlockedBadgeId(current, snapshot);
  if (unlocked) {
    toastBadgeId = unlocked;
  }
  hydrated = true;
  writeStore(snapshot);
  emit();
  if (unlocked) {
    emitToast();
  }
}
