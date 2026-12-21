"use client";

import Link from "next/link";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import { LIFE_AREAS } from "@/lib/navigation";
import { isActiveTask, todayTasks } from "@/lib/tasks";

export function AreasBoard() {
  const { store, today } = useTasks();
  const dueToday = todayTasks(store, today);

  return (
    <>
      <PageHeading
        eyebrow="Areas"
        title="Life areas"
        body="Open an area to see its planned and completed tasks. Custom categories come later."
      />
      <ul className="grid gap-3 sm:grid-cols-2">
        {LIFE_AREAS.map((area) => {
          const tasks = store.tasks.filter(
            (task) => task.area === area.name && isActiveTask(task),
          );
          const due = dueToday.filter((task) => task.area === area.name).length;

          return (
            <li key={area.name}>
              <Link
                href={`/planner?area=${encodeURIComponent(area.name)}`}
                className="block rounded-3xl border border-line bg-surface px-4 py-4"
              >
                <p className="font-semibold">{area.name}</p>
                <p className="mt-1 text-sm text-muted">{area.hint}</p>
                <p className="mt-3 text-sm text-ink">
                  {tasks.length} active {tasks.length === 1 ? "task" : "tasks"}
                  {due > 0 ? ` · ${due} on Today` : ""}
                </p>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
