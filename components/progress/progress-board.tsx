"use client";

import { AreaIcon } from "@/components/ui/area-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import { addDays, formatLongDate, startOfWeek } from "@/lib/dates";
import { AREAS, todayTasks, type AreaName } from "@/lib/tasks";

export function ProgressBoard() {
  const { store, today } = useTasks();
  const dueToday = todayTasks(store, today);
  const doneToday = dueToday.filter((task) =>
    store.completions.some(
      (completion) => completion.taskId === task.id && completion.completedOn === today,
    ),
  ).length;
  const weekStart = startOfWeek(today);
  const weekEnd = addDays(weekStart, 6);
  const weekCompletions = store.completions
    .filter(
      (completion) => completion.completedOn >= weekStart && completion.completedOn <= weekEnd,
    )
    .slice()
    .sort((left, right) => right.completedAt.localeCompare(left.completedAt));
  const areaCounts = AREAS.map((area) => {
    const count = weekCompletions.filter((completion) => {
      const task = store.tasks.find((item) => item.id === completion.taskId);
      return task?.area === area;
    }).length;
    return { area, count };
  }).filter((item) => item.count > 0);

  if (store.tasks.length === 0 && store.completions.length === 0) {
    return (
      <>
        <PageHeading
          eyebrow="Progress"
          title="Statistics and goals"
          body="Progress uses recorded completions only. No sample streaks or invented charts are shown."
        />
        <EmptyState
          title="Nothing to measure yet"
          body="Add and complete a task. Counts appear from your own records."
          icon="chart"
        />
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="Progress"
        title="Statistics and goals"
        body="These counts come from tasks and completions stored on this device."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <section className="surface-card rounded-3xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-purple-600">Today</p>
          <p className="mt-2 font-serif text-3xl">
            {doneToday} of {dueToday.length}
          </p>
          <p className="mt-1 text-sm text-muted">Due or overdue items completed today</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-beige-100">
            <div
              className="progress-fill h-full rounded-full bg-purple-600"
              style={{
                width: `${dueToday.length === 0 ? 0 : Math.round((doneToday / dueToday.length) * 100)}%`,
              }}
            />
          </div>
        </section>
        <section className="surface-card rounded-3xl p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-green-700">This week</p>
          <p className="mt-2 font-serif text-3xl">{weekCompletions.length}</p>
          <p className="mt-1 text-sm text-muted">
            Completions from {formatLongDate(weekStart)} to {formatLongDate(weekEnd)}
          </p>
        </section>
      </div>

      <section className="mt-5">
        <h2 className="font-serif text-2xl">This week by area</h2>
        {areaCounts.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No completions this week"
              body="Checked-off tasks will show here by area."
              icon="chart"
            />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {areaCounts.map((item) => (
              <li
                key={item.area}
                className="surface-card flex items-center justify-between rounded-3xl px-4 py-3"
              >
                <span className="flex items-center gap-3 font-semibold">
                  <AreaIcon area={item.area} size="sm" />
                  {item.area}
                </span>
                <span className="text-sm text-muted">
                  {item.count} {item.count === 1 ? "completion" : "completions"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-5">
        <h2 className="font-serif text-2xl">Recent completions</h2>
        {weekCompletions.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="Nothing completed this week"
              body="Complete a task on Today to record it here."
              icon="chart"
            />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {weekCompletions.map((completion) => {
              const task = store.tasks.find((item) => item.id === completion.taskId);
              return (
                <li
                  key={completion.id}
                  className="surface-card rounded-3xl p-4"
                >
                  <p className="font-semibold">{task?.title ?? "Removed task"}</p>
                  <p className="mt-1 text-sm text-muted">
                    {(task?.area as AreaName | undefined) ?? "Unknown area"} ·{" "}
                    {formatLongDate(completion.completedOn)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
