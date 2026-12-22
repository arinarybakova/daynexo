import { TASK_STORE_KEY, type TaskStore } from "@/lib/tasks";

export type BackupFile = {
  app: "daynexo";
  version: 1;
  exportedAt: string;
  storeKey: typeof TASK_STORE_KEY;
  tasks: TaskStore["tasks"];
  completions: TaskStore["completions"];
};

export function buildBackup(store: TaskStore, exportedAt: string): BackupFile {
  return {
    app: "daynexo",
    version: 1,
    exportedAt,
    storeKey: TASK_STORE_KEY,
    tasks: store.tasks,
    completions: store.completions,
  };
}

export function backupFilename(exportedAt: string): string {
  return `daynexo-backup-${exportedAt.slice(0, 10)}.json`;
}
