"use client";

import { useTasks } from "@/components/tasks/task-provider";

export function AddTaskButton() {
  const { setAddOpen } = useTasks();

  return (
    <button
      type="button"
      onClick={() => setAddOpen(true)}
      className="rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white"
    >
      + Add
    </button>
  );
}
