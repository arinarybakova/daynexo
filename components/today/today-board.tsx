"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import { formatLongDate } from "@/lib/dates";
import { formatTags, recurrenceLabel } from "@/lib/tasks";

export function TodayBoard() {
  const {
    tasks,
    completeTask,
    undoTask,
    isCompleteToday,
    isOverdue,
    setAddOpen,
    startEdit,
    today,
  } = useTasks();
  const doneCount = tasks.filter((task) => isCompleteToday(task.id)).length;

  return (
    <>
      <PageHeading
        eyebrow="Today"
        title="What matters today"
        body={`${formatLongDate(today)}. Tasks due today, one overdue item if a repeat was missed, and today’s completions are shown.`}
      />

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          body="Add a task to start Today. Nothing here is sample data."
        />
      ) : (
        <section className="space-y-3">
          <p className="text-sm text-muted">
            {doneCount} of {tasks.length} done today
          </p>
          <ul className="space-y-3">
            {tasks.map((task) => {
              const done = isCompleteToday(task.id);
              const overdue = isOverdue(task);
              return (
                <li
                  key={task.id}
                  className="flex items-start gap-3 rounded-3xl border border-line bg-surface p-4"
                >
                  <button
                    type="button"
                    aria-pressed={done}
                    aria-label={done ? `Undo ${task.title}` : `Complete ${task.title}`}
                    onClick={() => (done ? undoTask(task.id) : completeTask(task.id))}
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                      done
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-line bg-background"
                    }`}
                  >
                    {done ? "✓" : ""}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold ${done ? "text-muted line-through" : ""}`}>
                      {task.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {task.area} · {recurrenceLabel(task, today)}
                      {overdue ? " · Overdue" : ""}
                      {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(task.id)}
                      aria-label={`Edit ${task.title}`}
                      className="text-sm font-semibold text-green-700"
                    >
                      Edit
                    </button>
                    {done ? (
                      <button
                        type="button"
                        onClick={() => undoTask(task.id)}
                        className="text-sm font-semibold text-green-700"
                      >
                        Undo
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tasks.length === 0 ? (
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="mt-4 rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Add the first task
        </button>
      ) : null}
    </>
  );
}
