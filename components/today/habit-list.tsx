"use client";

import { useState } from "react";
import { AREA_MARKS } from "@/lib/area-marks";
import { habitDoneOn, habitEntryFor } from "@/lib/habits";
import type { Habit } from "@/lib/tasks";
import { useTasks } from "@/components/tasks/task-provider";

function NumericHabitRow({ habit }: { habit: Habit }) {
  const { store, today, checkInHabit, undoHabit } = useTasks();
  const entry = habitEntryFor(store.habitEntries, habit.id, today);
  const [value, setValue] = useState(String(entry?.value ?? ""));
  const done = habitDoneOn(habit, store.habitEntries, today);
  const mark = AREA_MARKS[habit.area];
  const linkedGoal = store.goals.find((goal) => goal.id === habit.goalId);

  return (
    <li className="flex flex-col gap-2 rounded-2xl px-1 py-2">
      <div className="min-w-0">
        <p className={`font-semibold ${done ? "text-muted" : ""}`}>{habit.title}</p>
        <p className="mt-0.5 text-xs text-muted">
          Target {habit.target} {habit.unit || "units"}
          {entry ? ` · recorded ${entry.value}` : ""}
          {linkedGoal ? ` · ${linkedGoal.title}` : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="rounded-full px-2 py-1 text-[11px] font-semibold"
          style={{ background: mark.soft, color: mark.solid }}
        >
          {habit.area}
        </span>
        <input
          type="number"
          min={0}
          inputMode="decimal"
          aria-label={`${habit.title} value`}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="w-20 rounded-xl border border-line bg-background px-2 py-1.5 text-sm"
        />
        <button
          type="button"
          onClick={() => checkInHabit(habit.id, Number(value) || 0)}
          className="rounded-full bg-green-700 px-3 py-1.5 text-sm font-semibold text-white"
        >
          Save
        </button>
        {entry ? (
          <button
            type="button"
            onClick={() => {
              undoHabit(habit.id);
              setValue("");
            }}
            className="text-sm font-semibold text-muted"
          >
            Undo
          </button>
        ) : null}
      </div>
    </li>
  );
}

export function HabitList() {
  const { habits, store, today, checkInHabit, undoHabit, setAddOpen } = useTasks();

  if (habits.length === 0) {
    return (
      <section className="surface-card mb-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Habits</h2>
        <p className="mt-2 text-sm text-muted">
          No habits yet. Add a yes/no habit or a numeric one such as minutes or pages.
        </p>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="mt-3 text-sm font-semibold text-purple-600"
        >
          + Add habit
        </button>
      </section>
    );
  }

  const doneCount = habits.filter((habit) => habitDoneOn(habit, store.habitEntries, today)).length;

  return (
    <section className="surface-card mb-4 rounded-[1.6rem] p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-serif text-xl">Habits</h2>
        <p className="text-sm text-muted">
          {doneCount} of {habits.length} done
        </p>
      </div>
      <ul className="space-y-2">
        {habits.map((habit) => {
          if (habit.kind === "numeric") {
            return <NumericHabitRow key={habit.id} habit={habit} />;
          }

          const done = habitDoneOn(habit, store.habitEntries, today);
          const mark = AREA_MARKS[habit.area];
          const linkedGoal = store.goals.find((goal) => goal.id === habit.goalId);

          return (
            <li key={habit.id} className="flex items-start gap-3 rounded-2xl px-1 py-2">
              <button
                type="button"
                aria-pressed={done}
                aria-label={done ? `Undo ${habit.title}` : `Check in ${habit.title}`}
                onClick={() => (done ? undoHabit(habit.id) : checkInHabit(habit.id, 1))}
                className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                  done ? "border-green-700 bg-green-700 text-white" : "border-line bg-background"
                }`}
              >
                {done ? "✓" : ""}
              </button>
              <div className="min-w-0 flex-1">
                <p className={`font-semibold ${done ? "text-muted line-through" : ""}`}>
                  {habit.title}
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  Daily check-in
                  {linkedGoal ? ` · ${linkedGoal.title}` : ""}
                </p>
              </div>
              <span
                className="rounded-full px-2 py-1 text-[11px] font-semibold"
                style={{ background: mark.soft, color: mark.solid }}
              >
                {habit.area}
              </span>
            </li>
          );
        })}
      </ul>
      <button
        type="button"
        onClick={() => setAddOpen(true)}
        className="mt-3 text-sm font-semibold text-purple-600"
      >
        + Add habit
      </button>
    </section>
  );
}
