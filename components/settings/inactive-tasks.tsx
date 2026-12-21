"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useTasks } from "@/components/tasks/task-provider";
import { formatTags, taskStatus } from "@/lib/tasks";

export function InactiveTasks() {
  const { store, resumeTask, restoreTask } = useTasks();
  const paused = store.tasks.filter((task) => taskStatus(task) === "paused");
  const archived = store.tasks.filter((task) => taskStatus(task) === "archived");

  return (
    <section className="mt-4 space-y-4">
      <div className="rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-serif text-xl">Paused</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Paused tasks leave Today and future planned days. Past completions stay.
        </p>
        {paused.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="No paused tasks" body="Pause a task from Edit when you need a break." />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {paused.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line px-3 py-3"
              >
                <div>
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm text-muted">
                    {task.area}
                    {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => resumeTask(task.id)}
                  className="text-sm font-semibold text-green-700"
                >
                  Resume
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="rounded-3xl border border-line bg-surface p-5">
        <h2 className="font-serif text-xl">Archived</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Archived tasks stay out of Today. Completion history is kept.
        </p>
        {archived.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="No archived tasks" body="Archive a task from Edit when it is finished for now." />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {archived.map((task) => (
              <li
                key={task.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line px-3 py-3"
              >
                <div>
                  <p className="font-semibold">{task.title}</p>
                  <p className="text-sm text-muted">
                    {task.area}
                    {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => restoreTask(task.id)}
                  className="text-sm font-semibold text-green-700"
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
