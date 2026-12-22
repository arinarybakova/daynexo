"use client";

import { AreaIcon } from "@/components/ui/area-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import { addDays, formatLongDate, formatShortDate, startOfWeek } from "@/lib/dates";
import { BADGES, goalProgress, habitDoneOn } from "@/lib/habits";
import { currentStreak, weekPlanStats } from "@/lib/progress";
import { AREAS, todayTasks, type AreaName } from "@/lib/tasks";

function BadgeCollection({
  unlockedIds,
  badges,
}: {
  unlockedIds: Set<string>;
  badges: { id: string; unlockedOn: string }[];
}) {
  return (
    <section className="mt-5">
      <h2 className="font-serif text-2xl">Achievements</h2>
      <p className="mt-1 text-sm text-muted">
        Badges unlock once from recorded activity. Missed days do not take them away.
      </p>
      <ul className="mt-3 grid grid-cols-3 gap-2">
        {BADGES.map((badge) => {
          const unlocked = unlockedIds.has(badge.id);
          const record = badges.find((item) => item.id === badge.id);
          return (
            <li
              key={badge.id}
              className={`surface-card rounded-[1.35rem] p-3 text-center ${unlocked ? "" : "opacity-60"}`}
            >
              <span
                className={`mx-auto mb-2 grid h-14 w-14 place-items-center rounded-full text-xl ${
                  unlocked ? "bg-green-100 text-green-700" : "bg-beige-100 text-muted"
                }`}
              >
                ★
              </span>
              <p className="text-xs font-semibold leading-4">{badge.name}</p>
              <p className="mt-1 text-[10px] text-muted">
                {record ? `Unlocked ${formatShortDate(record.unlockedOn)}` : badge.description}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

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
  const week = weekPlanStats(store, today);
  const streak = currentStreak(store, today);
  const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayCounts = week.days.map(
    (day) => store.completions.filter((completion) => completion.completedOn === day).length,
  );
  const maxDayCount = Math.max(1, ...dayCounts);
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

  const habitsDoneToday = store.habits.filter(
    (habit) => habit.status === "active" && habitDoneOn(habit, store.habitEntries, today),
  ).length;
  const activeHabits = store.habits.filter((habit) => habit.status === "active").length;
  const visibleGoals = store.goals.filter(
    (goal) => goal.status === "active" || goal.status === "completed",
  );
  const unlockedIds = new Set(store.badges.map((badge) => badge.id));

  if (
    store.tasks.length === 0 &&
    store.completions.length === 0 &&
    store.habits.length === 0 &&
    store.goals.length === 0
  ) {
    return (
      <>
        <PageHeading
          eyebrow="Progress"
          title="Weekly Progress"
          body="Progress uses recorded tasks, habits, and goals only. No sample streaks or invented charts are shown."
        />
        <EmptyState
          title="Nothing to measure yet"
          body="Add a task, habit, or goal. Counts appear from your own records."
          icon="chart"
        />
        <BadgeCollection unlockedIds={unlockedIds} badges={store.badges} />
      </>
    );
  }

  return (
    <>
      <PageHeading
        eyebrow="Progress"
        title="Weekly Progress"
        body="These counts come from tasks, habits, and goals stored on this device."
      />

      <section className="surface-card mb-4 rounded-[1.6rem] p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">This week</p>
            <p className="text-sm text-muted">
              {week.completed} of {week.planned} planned items completed
            </p>
          </div>
          <p className="font-serif text-3xl text-green-700">{week.percent}%</p>
        </div>
        <div className="mt-4 flex h-28 items-end gap-2">
          {dayCounts.map((count, index) => (
            <div key={week.days[index]} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`w-full rounded-t-xl ${
                  count === 0 ? "bg-beige-100" : index >= 5 ? "bg-purple-600" : "bg-green-700"
                }`}
                style={{ height: count === 0 ? "8px" : `${Math.max(16, (count / maxDayCount) * 88)}px` }}
              />
              <span className="text-[10px] text-muted">{weekdayLabels[index]}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Current streak: {streak} {streak === 1 ? "day" : "days"} with at least one completion
        </p>
      </section>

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
        <h2 className="font-serif text-2xl">Habits today</h2>
        <p className="mt-1 text-sm text-muted">
          {activeHabits === 0
            ? "No active habits yet."
            : `${habitsDoneToday} of ${activeHabits} habits checked in from recorded values.`}
        </p>
      </section>

      <section className="mt-5">
        <h2 className="font-serif text-2xl">Goals</h2>
        {visibleGoals.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No goals yet"
              body="Create a goal from Add. Progress stays at the values you record."
              icon="spark"
            />
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {visibleGoals.map((goal) => (
              <li key={goal.id} className="surface-card rounded-3xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">{goal.title}</p>
                    <p className="text-sm text-muted">
                      {goal.area} · {goal.current} / {goal.target} {goal.unit}
                      {goal.status === "completed" ? " · Reached" : ""}
                    </p>
                  </div>
                  <p className="font-serif text-2xl text-green-700">{goalProgress(goal)}%</p>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-beige-100">
                  <div
                    className="progress-fill h-full rounded-full bg-green-700"
                    style={{ width: `${goalProgress(goal)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <BadgeCollection unlockedIds={unlockedIds} badges={store.badges} />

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
