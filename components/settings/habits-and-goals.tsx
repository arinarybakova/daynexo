"use client";

import { EmptyState } from "@/components/ui/empty-state";
import { useTasks } from "@/components/tasks/task-provider";
import { goalProgress } from "@/lib/habits";

export function HabitsAndGoals() {
  const {
    store,
    pauseHabit,
    resumeHabit,
    archiveHabit,
    restoreHabit,
    pauseGoal,
    resumeGoal,
    archiveGoal,
    restoreGoal,
    updateGoalProgress,
  } = useTasks();

  const activeHabits = store.habits.filter((habit) => habit.status === "active");
  const pausedHabits = store.habits.filter((habit) => habit.status === "paused");
  const archivedHabits = store.habits.filter((habit) => habit.status === "archived");
  const visibleGoals = store.goals.filter(
    (goal) => goal.status === "active" || goal.status === "completed",
  );
  const pausedGoals = store.goals.filter((goal) => goal.status === "paused");
  const archivedGoals = store.goals.filter((goal) => goal.status === "archived");

  return (
    <section className="space-y-4">
      <div className="surface-card rounded-3xl p-5">
        <h2 className="font-serif text-xl">Habits</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Pause or archive a habit without deleting its check-ins.
        </p>
        {activeHabits.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="No active habits" body="Add a habit from the + button." />
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {activeHabits.map((habit) => (
              <li
                key={habit.id}
                className="flex flex-col gap-2 rounded-2xl border border-line px-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{habit.title}</p>
                  <p className="text-sm text-muted">
                    {habit.area} · {habit.kind === "binary" ? "Yes / no" : `${habit.target} ${habit.unit}`}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => pauseHabit(habit.id)}
                    className="text-sm font-semibold text-green-700"
                  >
                    Pause
                  </button>
                  <button
                    type="button"
                    onClick={() => archiveHabit(habit.id)}
                    className="text-sm font-semibold text-muted"
                  >
                    Archive
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {pausedHabits.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {pausedHabits.map((habit) => (
              <li key={habit.id} className="flex items-center justify-between rounded-2xl bg-beige-100 px-3 py-3">
                <p className="font-semibold">{habit.title} · paused</p>
                <button
                  type="button"
                  onClick={() => resumeHabit(habit.id)}
                  className="text-sm font-semibold text-green-700"
                >
                  Resume
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {archivedHabits.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {archivedHabits.map((habit) => (
              <li key={habit.id} className="flex items-center justify-between rounded-2xl bg-beige-100 px-3 py-3">
                <p className="font-semibold">{habit.title} · archived</p>
                <button
                  type="button"
                  onClick={() => restoreHabit(habit.id)}
                  className="text-sm font-semibold text-green-700"
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="surface-card rounded-3xl p-5">
        <h2 className="font-serif text-xl">Goals</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Update progress by hand, or let linked tasks and habits add to it.
        </p>
        {visibleGoals.length === 0 ? (
          <div className="mt-3">
            <EmptyState title="No active goals" body="Add a goal from the + button." />
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {visibleGoals.map((goal) => (
              <li key={goal.id} className="rounded-2xl border border-line px-3 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{goal.title}</p>
                    <p className="text-sm text-muted">
                      {goal.current} / {goal.target} {goal.unit} · {goalProgress(goal)}%
                      {goal.status === "completed" ? " · Reached" : ""}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    {goal.status === "active" ? (
                      <button
                        type="button"
                        onClick={() => pauseGoal(goal.id)}
                        className="text-sm font-semibold text-green-700"
                      >
                        Pause
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => archiveGoal(goal.id)}
                      className="text-sm font-semibold text-muted"
                    >
                      Archive
                    </button>
                  </div>
                </div>
                <label className="mt-3 block text-sm font-semibold">
                  Current progress
                  <input
                    type="number"
                    min={0}
                    value={goal.current}
                    onChange={(event) => updateGoalProgress(goal.id, Number(event.target.value) || 0)}
                    className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2 font-normal"
                  />
                </label>
              </li>
            ))}
          </ul>
        )}
        {pausedGoals.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {pausedGoals.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between rounded-2xl bg-beige-100 px-3 py-3">
                <p className="font-semibold">{goal.title} · paused</p>
                <button
                  type="button"
                  onClick={() => resumeGoal(goal.id)}
                  className="text-sm font-semibold text-green-700"
                >
                  Resume
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {archivedGoals.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {archivedGoals.map((goal) => (
              <li key={goal.id} className="flex items-center justify-between rounded-2xl bg-beige-100 px-3 py-3">
                <p className="font-semibold">{goal.title} · archived</p>
                <button
                  type="button"
                  onClick={() => restoreGoal(goal.id)}
                  className="text-sm font-semibold text-green-700"
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
