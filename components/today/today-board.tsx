"use client";

import { AreaIcon } from "@/components/ui/area-icon";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { EmptyState } from "@/components/ui/empty-state";
import { useProfile } from "@/components/profile/profile-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { formatLongDate } from "@/lib/dates";
import { formatTags, recurrenceLabel } from "@/lib/tasks";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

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
  const { profile } = useProfile();
  const doneCount = tasks.filter((task) => isCompleteToday(task.id)).length;
  const progress = tasks.length === 0 ? 0 : Math.round((doneCount / tasks.length) * 100);
  const greeting = greetingForHour(new Date().getHours());
  const namePart = profile.displayName ? `, ${profile.displayName}` : "";

  return (
    <>
      <header className="mb-5 flex items-start gap-3">
        <AvatarMark avatarId={profile.avatarId} size="md" />
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-600">Today</p>
          <h1 className="mt-1 font-serif text-3xl tracking-tight md:text-4xl">
            {greeting}
            {namePart}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
            {formatLongDate(today)}. Due today, one overdue item if a repeat was missed, and today’s
            completions.
          </p>
        </div>
      </header>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          body="Add a task to start Today. Nothing here is sample data."
          icon="leaf"
        />
      ) : (
        <section className="space-y-4">
          <div className="surface-card rounded-3xl p-4">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-ink">
                  {doneCount} of {tasks.length} done today
                </p>
                <p className="mt-1 text-sm text-muted">{progress}% of today’s list</p>
              </div>
              <p className="font-serif text-3xl text-green-700">{progress}%</p>
            </div>
            <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-beige-100">
              <div
                className="progress-fill h-full rounded-full bg-green-700"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <ul className="space-y-3">
            {tasks.map((task) => {
              const done = isCompleteToday(task.id);
              const overdue = isOverdue(task);
              return (
                <li
                  key={task.id}
                  className={`surface-card flex items-start gap-3 rounded-3xl p-4 transition-transform ${
                    done ? "opacity-80" : "hover:-translate-y-0.5"
                  }`}
                >
                  <button
                    type="button"
                    aria-pressed={done}
                    aria-label={done ? `Undo ${task.title}` : `Complete ${task.title}`}
                    onClick={() => (done ? undoTask(task.id) : completeTask(task.id))}
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      done
                        ? "border-green-700 bg-green-700 text-white"
                        : "border-line bg-background hover:border-green-700"
                    }`}
                  >
                    {done ? "✓" : ""}
                  </button>
                  <div className="mt-0.5 shrink-0">
                    <AreaIcon area={task.area} size="sm" />
                  </div>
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
          className="mt-4 rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(85,122,92,0.25)] transition-transform hover:-translate-y-0.5"
        >
          Add the first task
        </button>
      ) : null}
    </>
  );
}
