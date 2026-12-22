import { TASK_STORE_KEY, type TaskStore } from "@/lib/tasks";

export type BackupFile = {
  app: "daynexo";
  version: 2;
  exportedAt: string;
  storeKey: typeof TASK_STORE_KEY;
  tasks: TaskStore["tasks"];
  completions: TaskStore["completions"];
  habits: TaskStore["habits"];
  habitEntries: TaskStore["habitEntries"];
  goals: TaskStore["goals"];
  badges: TaskStore["badges"];
};

export function buildBackup(store: TaskStore, exportedAt: string): BackupFile {
  return {
    app: "daynexo",
    version: 2,
    exportedAt,
    storeKey: TASK_STORE_KEY,
    tasks: store.tasks,
    completions: store.completions,
    habits: store.habits,
    habitEntries: store.habitEntries,
    goals: store.goals,
    badges: store.badges,
  };
}

export function backupFilename(exportedAt: string): string {
  return `daynexo-backup-${exportedAt.slice(0, 10)}.json`;
}
