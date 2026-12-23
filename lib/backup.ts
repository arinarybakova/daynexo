import type { FinanceStore } from "@/lib/finance";
import { TASK_STORE_KEY, type TaskStore } from "@/lib/tasks";

export type BackupFile = {
  app: "daynexo";
  version: 4;
  exportedAt: string;
  storeKey: typeof TASK_STORE_KEY;
  tasks: TaskStore["tasks"];
  completions: TaskStore["completions"];
  habits: TaskStore["habits"];
  habitEntries: TaskStore["habitEntries"];
  goals: TaskStore["goals"];
  badges: TaskStore["badges"];
  pets: TaskStore["pets"];
  careItems: TaskStore["careItems"];
  careLogs: TaskStore["careLogs"];
  familyDates: TaskStore["familyDates"];
  finance: FinanceStore;
};

export function buildBackup(store: TaskStore, exportedAt: string, finance: FinanceStore): BackupFile {
  return {
    app: "daynexo",
    version: 4,
    exportedAt,
    storeKey: TASK_STORE_KEY,
    tasks: store.tasks,
    completions: store.completions,
    habits: store.habits,
    habitEntries: store.habitEntries,
    goals: store.goals,
    badges: store.badges,
    pets: store.pets,
    careItems: store.careItems,
    careLogs: store.careLogs,
    familyDates: store.familyDates,
    finance,
  };
}

export function backupFilename(exportedAt: string): string {
  return `daynexo-backup-${exportedAt.slice(0, 10)}.json`;
}
