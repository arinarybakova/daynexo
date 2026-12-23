"use client";

import { useState } from "react";
import { useFinance } from "@/components/finance/finance-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { backupFilename, buildBackup } from "@/lib/backup";

export function BackupExport() {
  const { store } = useTasks();
  const { store: finance } = useFinance();
  const [message, setMessage] = useState("");

  function exportBackup() {
    const exportedAt = new Date().toISOString();
    const backup = buildBackup(store, exportedAt, finance);
    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = backupFilename(exportedAt);
    link.click();
    URL.revokeObjectURL(url);
    setMessage(
      `Exported ${store.tasks.length} task${store.tasks.length === 1 ? "" : "s"}, ${store.habits.length} habit${store.habits.length === 1 ? "" : "s"}, ${store.goals.length} goal${store.goals.length === 1 ? "" : "s"}, ${store.pets.length} pet${store.pets.length === 1 ? "" : "s"}, ${store.careItems.length} care item${store.careItems.length === 1 ? "" : "s"}, ${store.familyDates.length} family date${store.familyDates.length === 1 ? "" : "s"}, and ${store.badges.length} badge${store.badges.length === 1 ? "" : "s"}.`,
    );
  }

  return (
    <section className="surface-card rounded-3xl p-5">
      <h2 className="font-serif text-xl">Backup</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Download a copy of the tasks, habits, goals, badges, pets, care, family dates, finance
        records, and history saved on this device. Importing a backup file is not in this version.
        Google Calendar tokens are not included.
      </p>
      <p className="mt-3 text-sm text-ink">
        {store.tasks.length} task{store.tasks.length === 1 ? "" : "s"} ·{" "}
        {store.completions.length} completion{store.completions.length === 1 ? "" : "s"} ·{" "}
        {store.habits.length} habit{store.habits.length === 1 ? "" : "s"} ·{" "}
        {store.goals.length} goal{store.goals.length === 1 ? "" : "s"} ·{" "}
        {store.pets.length} pet{store.pets.length === 1 ? "" : "s"} ·{" "}
        {store.careItems.length} care {store.careItems.length === 1 ? "item" : "items"} ·{" "}
        {store.familyDates.length} family {store.familyDates.length === 1 ? "date" : "dates"}
      </p>
      <button
        type="button"
        onClick={exportBackup}
        className="mt-4 rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white"
      >
        Export backup
      </button>
      {message ? <p className="mt-3 text-sm text-green-700">{message}</p> : null}
    </section>
  );
}
