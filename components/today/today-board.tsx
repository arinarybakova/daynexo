"use client";

import Link from "next/link";
import { AreaIcon } from "@/components/ui/area-icon";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { EmptyState } from "@/components/ui/empty-state";
import { HabitList } from "@/components/today/habit-list";
import { useProfile } from "@/components/profile/profile-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { BADGES, goalProgress } from "@/lib/habits";
import { AREA_MARKS } from "@/lib/area-marks";
import { formatLongDate } from "@/lib/dates";
import { LIFE_AREAS } from "@/lib/navigation";
import { currentStreak, weekPlanStats } from "@/lib/progress";
import { formatTags, recurrenceLabel } from "@/lib/tasks";

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning!";
  if (hour < 17) return "Good afternoon!";
  return "Good evening!";
}

export function TodayBoard() {
  const {
    store,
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
  const greeting = greetingForHour(new Date().getHours());
  const hello = profile.displayName ? `Hello, ${profile.displayName}` : "Hello";
  const streak = currentStreak(store, today);
  const week = weekPlanStats(store, today);
  const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return (
    <>
      <header className="mb-5 flex items-start gap-3">
        <AvatarMark avatarId={profile.avatarId} size="md" />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-purple-600">{greeting}</p>
          <h1 className="mt-0.5 font-serif text-3xl tracking-tight">{hello}</h1>
          <p className="mt-1 text-sm text-muted">Here&apos;s your life at a glance today.</p>
          <p className="mt-1 text-xs text-muted">{formatLongDate(today)}</p>
        </div>
      </header>

      <ul className="mb-4 grid grid-cols-4 gap-2 sm:grid-cols-7">
        {LIFE_AREAS.map((area) => (
          <li key={area.name}>
            <Link
              href={`/planner?area=${encodeURIComponent(area.name)}`}
              className="surface-card flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center"
            >
              <AreaIcon area={area.name} size="md" />
              <span className="text-[11px] font-semibold">{area.name}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/planner"
            className="surface-card flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[1.05rem] bg-purple-100 text-purple-600">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="5" width="16" height="15" rx="2" />
                <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-[11px] font-semibold">Calendar</span>
          </Link>
        </li>
      </ul>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <section className="surface-card rounded-2xl p-3">
          <p className="text-[11px] font-semibold text-muted">Tasks</p>
          <p className="mt-1 font-serif text-2xl">
            {doneCount} / {tasks.length}
          </p>
          <p className="text-[11px] text-muted">Completed</p>
        </section>
        <section className="surface-card rounded-2xl p-3">
          <p className="text-[11px] font-semibold text-muted">Streak</p>
          <p className="mt-1 font-serif text-2xl">{streak}</p>
          <p className="text-[11px] text-muted">{streak === 1 ? "day" : "days"}</p>
        </section>
        <section className="surface-card rounded-2xl p-3">
          <p className="text-[11px] font-semibold text-muted">Calories</p>
          <p className="mt-1 font-serif text-xl leading-6">Later</p>
          <p className="text-[11px] text-muted">Not connected</p>
        </section>
      </div>

      <section className="surface-card mb-4 rounded-3xl p-4">
        <div className="flex items-center gap-4">
          <div
            className="grid h-20 w-20 place-items-center rounded-full"
            style={{
              background: `conic-gradient(#4f9a62 ${week.percent}%, #f4ebe3 0)`,
            }}
          >
            <div className="grid h-14 w-14 place-items-center rounded-full bg-surface">
              <span className="font-serif text-lg">{week.percent}%</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">This Week</p>
            <p className="text-sm text-muted">
              {week.completed} of {week.planned} planned items completed
            </p>
            <div className="mt-3 flex justify-between gap-1">
              {week.days.map((day, index) => {
                const dayDone =
                  store.completions.some((completion) => completion.completedOn === day) ||
                  store.habitEntries.some((entry) => entry.date === day && entry.value > 0);
                return (
                  <div key={day} className="flex flex-1 flex-col items-center gap-1">
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full text-[10px] ${
                        dayDone ? "bg-green-700 text-white" : "bg-beige-100 text-muted"
                      }`}
                    >
                      {dayDone ? "✓" : ""}
                    </span>
                    <span className="text-[10px] text-muted">{weekdayLabels[index]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <HabitList />

      {store.goals.filter((goal) => goal.status === "active" || goal.status === "completed").length >
      0 ? (
        <section className="surface-card mb-4 rounded-3xl p-4">
          <h2 className="font-serif text-xl">Goals</h2>
          <ul className="mt-3 space-y-3">
            {store.goals
              .filter((goal) => goal.status === "active" || goal.status === "completed")
              .map((goal) => (
                <li key={goal.id}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{goal.title}</p>
                    <p className="text-sm text-muted">
                      {goal.current} / {goal.target} {goal.unit}
                    </p>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-beige-100">
                    <div
                      className="progress-fill h-full rounded-full bg-purple-600"
                      style={{ width: `${goalProgress(goal)}%` }}
                    />
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ) : null}

      {store.badges.length > 0 ? (
        <p className="mb-4 text-sm text-muted">
          Latest badge:{" "}
          {BADGES.find((badge) => badge.id === store.badges[store.badges.length - 1]?.id)?.name ??
            "Unlocked"}
        </p>
      ) : null}

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          body="Add a task to start Today. Nothing here is sample data."
          icon="leaf"
        />
      ) : (
        <section className="surface-card rounded-3xl p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl">Today&apos;s Tasks</h2>
            <p className="text-sm text-muted">
              {doneCount} of {tasks.length} done
            </p>
          </div>
          <ul className="space-y-2">
            {tasks.map((task) => {
              const done = isCompleteToday(task.id);
              const overdue = isOverdue(task);
              const mark = AREA_MARKS[task.area];
              return (
                <li key={task.id} className="flex items-start gap-3 rounded-2xl px-1 py-2">
                  <button
                    type="button"
                    aria-pressed={done}
                    aria-label={done ? `Undo ${task.title}` : `Complete ${task.title}`}
                    onClick={() => (done ? undoTask(task.id) : completeTask(task.id))}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                      done ? "border-green-700 bg-green-700 text-white" : "border-line bg-background"
                    }`}
                  >
                    {done ? "✓" : ""}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold ${done ? "text-muted line-through" : ""}`}>
                      {task.title}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {recurrenceLabel(task, today)}
                      {overdue ? " · Overdue" : ""}
                      {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                    </p>
                  </div>
                  <span
                    className="rounded-full px-2 py-1 text-[11px] font-semibold"
                    style={{ background: mark.soft, color: mark.solid }}
                  >
                    {task.area}
                  </span>
                  <button
                    type="button"
                    onClick={() => startEdit(task.id)}
                    aria-label={`Edit ${task.title}`}
                    className="text-sm font-semibold text-green-700"
                  >
                    Edit
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="mt-3 text-sm font-semibold text-purple-600"
          >
            + Add task
          </button>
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
