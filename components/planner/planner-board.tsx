"use client";

import { useMemo, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import {
  addMonths,
  formatLongDate,
  formatMonthYear,
  isSameMonth,
  monthGrid,
  startOfMonth,
} from "@/lib/dates";
import {
  AREAS,
  completionFor,
  isDueOn,
  formatTags,
  showsAsPlanned,
  type AreaName,
  type Task,
} from "@/lib/tasks";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type AreaFilter = "All" | AreaName;

function matchesArea(task: Task | undefined, filter: AreaFilter) {
  return filter === "All" || task?.area === filter;
}

export function PlannerBoard() {
  const { store, today, completeTask, undoTask, startEdit } = useTasks();
  const [month, setMonth] = useState(startOfMonth(today));
  const [selected, setSelected] = useState(today);
  const [area, setArea] = useState<AreaFilter>("All");

  const days = useMemo(() => monthGrid(month), [month]);

  const plannedByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const day of days) {
      map.set(
        day,
        store.tasks.filter(
          (task) => showsAsPlanned(task, day, today) && matchesArea(task, area),
        ),
      );
    }
    return map;
  }, [area, days, store.tasks, today]);

  const completedByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const day of days) {
      const completed = store.completions
        .filter((completion) => completion.completedOn === day)
        .map((completion) => store.tasks.find((task) => task.id === completion.taskId))
        .filter((task): task is Task => Boolean(task) && matchesArea(task, area));
      map.set(day, completed);
    }
    return map;
  }, [area, days, store.completions, store.tasks]);

  const selectedPlanned = plannedByDay.get(selected) ?? [];
  const selectedCompleted = completedByDay.get(selected) ?? [];

  return (
    <>
      <PageHeading
        eyebrow="Planner"
        title="Calendar and history"
        body="Planned dates and completion dates stay separate. Choose a day to see what was due and what was done."
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {(["All", ...AREAS] as AreaFilter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setArea(item)}
            className={`rounded-full px-3 py-1.5 text-sm ${
              area === item ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="rounded-3xl border border-line bg-surface p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMonth(startOfMonth(addMonths(month, -1)))}
            className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold"
          >
            Previous
          </button>
          <h2 className="font-serif text-xl">{formatMonthYear(month)}</h2>
          <button
            type="button"
            onClick={() => setMonth(startOfMonth(addMonths(month, 1)))}
            className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold"
          >
            Next
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {days.map((day) => {
            const planned = plannedByDay.get(day) ?? [];
            const completed = completedByDay.get(day) ?? [];
            const inMonth = isSameMonth(day, month);
            const isSelected = day === selected;
            const isToday = day === today;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelected(day)}
                aria-label={formatLongDate(day)}
                aria-pressed={isSelected}
                className={`min-h-14 rounded-2xl px-1 py-1 text-sm ${
                  isSelected
                    ? "bg-green-700 text-white"
                    : inMonth
                      ? "bg-background text-ink"
                      : "bg-transparent text-muted"
                }`}
              >
                <span className={`block ${isToday && !isSelected ? "font-bold text-green-700" : ""}`}>
                  {Number(day.slice(8))}
                </span>
                <span className="mt-1 flex justify-center gap-1">
                  {planned.length > 0 ? (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? "bg-white" : "bg-purple-600"
                      }`}
                      title={`${planned.length} planned`}
                    />
                  ) : null}
                  {completed.length > 0 ? (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? "bg-beige-100" : "bg-green-700"
                      }`}
                      title={`${completed.length} completed`}
                    />
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">
          Purple marks a planned task. Green marks a completion.
        </p>
      </section>

      <section className="mt-5 space-y-4">
        <h2 className="font-serif text-2xl">{formatLongDate(selected)}</h2>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-purple-600">
            Planned
          </h3>
          {selectedPlanned.length === 0 ? (
            <div className="mt-2">
              <EmptyState
                title="Nothing planned"
                body="No tasks were due on this date for the current filter."
              />
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {selectedPlanned.map((task) => {
                const doneOnThisDay = Boolean(completionFor(store.completions, task.id, selected));
                const canToggle = selected === today;
                return (
                  <li
                    key={`planned-${task.id}`}
                    className="rounded-3xl border border-line bg-surface p-4"
                  >
                    <p className="font-semibold">{task.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {task.area} · Planned for this day
                      {doneOnThisDay ? " · Also completed this day" : ""}
                      {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                    </p>
                    <div className="mt-2 flex gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(task.id)}
                        aria-label={`Edit ${task.title}`}
                        className="text-sm font-semibold text-green-700"
                      >
                        Edit
                      </button>
                      {canToggle ? (
                        <button
                          type="button"
                          onClick={() =>
                            doneOnThisDay ? undoTask(task.id) : completeTask(task.id)
                          }
                          className="text-sm font-semibold text-green-700"
                        >
                          {doneOnThisDay ? "Undo" : "Complete"}
                        </button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-green-700">
            Completed
          </h3>
          {selectedCompleted.length === 0 ? (
            <div className="mt-2">
              <EmptyState
                title="No completions"
                body="Nothing was checked off on this date for the current filter."
              />
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {selectedCompleted.map((task) => (
                <li
                  key={`completed-${task.id}`}
                  className="rounded-3xl border border-line bg-surface p-4"
                >
                  <p className="font-semibold">{task.title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {task.area} · Completed on this day
                    {isDueOn(task, selected) ? "" : " · Planned for another day"}
                    {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </>
  );
}
