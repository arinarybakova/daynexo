"use client";

import { useTasks } from "@/components/tasks/task-provider";

export function AddTaskButton() {
  const { setAddOpen } = useTasks();

  return (
    <button
      type="button"
      onClick={() => setAddOpen(true)}
      className="rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(85,122,92,0.22)] transition-transform hover:-translate-y-0.5"
    >
      + Add
    </button>
  );
}
