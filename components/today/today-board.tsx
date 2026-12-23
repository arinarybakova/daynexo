"use client";

import Link from "next/link";
import { Check, ChevronRight, Flame, Heart, ListChecks, Trophy, Utensils } from "lucide-react";
import { AreaIcon } from "@/components/ui/area-icon";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { EmptyState } from "@/components/ui/empty-state";
import { CalendarEvents } from "@/components/calendar/calendar-events";
import { HabitList } from "@/components/today/habit-list";
import { useProfile } from "@/components/profile/profile-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { careDueState, familyDateOccursOn, lastCareLog, nextFamilyOccurrence, upcomingFamilyDates } from "@/lib/care";
import { BADGES, goalProgress } from "@/lib/habits";
import { AREA_MARKS } from "@/lib/area-marks";
import { formatLongDate } from "@/lib/dates";
import { LIFE_AREAS } from "@/lib/navigation";
import { currentStreak, weekPlanStats } from "@/lib/progress";
import { formatTags, recurrenceLabel } from "@/lib/tasks";

const TODAY_AREA_ORDER = ["Health", "Family", "Pets", "Career", "Home", "Business", "Finances"] as const;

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
    completeCareItem,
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
  const unlockedBadges = BADGES.filter((badge) =>
    store.badges.some((item) => item.id === badge.id),
  );
  const visibleGoals = store.goals.filter(
    (goal) => goal.status === "active" || goal.status === "completed",
  );
  const todayAreas = TODAY_AREA_ORDER.map(
    (name) => LIFE_AREAS.find((area) => area.name === name) ?? { name, hint: "" },
  );
  const dueCare = store.careItems.filter(
    (item) => item.status === "active" && careDueState(item, today) !== "upcoming",
  );
  const familySoon = upcomingFamilyDates(store.familyDates, today, 7);

  return (
    <>
      <header className="mb-5 flex items-start gap-3">
        <AvatarMark avatarId={profile.avatarId} size="lg" />
        <div className="min-w-0 pt-1">
          <p className="flex items-center gap-1 text-sm font-semibold text-purple-600">
            {greeting}
            <Heart className="h-3.5 w-3.5 fill-purple-600" />
          </p>
          <h1 className="mt-0.5 font-serif text-[2rem] leading-tight tracking-tight">{hello}</h1>
          <p className="mt-1 text-sm text-muted">Here&apos;s your life at a glance today.</p>
          <p className="mt-1 text-xs text-muted">{formatLongDate(today)}</p>
        </div>
      </header>

      <ul className="mb-4 grid grid-cols-5 gap-2">
        {todayAreas.map((area) => (
          <li key={area.name}>
            <Link
              href={
                area.name === "Pets"
                  ? "/pets"
                  : area.name === "Family"
                    ? "/family"
                    : area.name === "Finances"
                      ? "/finances"
                      : `/planner?area=${encodeURIComponent(area.name)}`
              }
              className="area-tile flex flex-col items-center gap-1.5 rounded-[1.35rem] px-1 py-2.5 text-center"
            >
              <AreaIcon area={area.name} size="md" />
              <span className="text-[10px] font-semibold leading-tight sm:text-[11px]">{area.name}</span>
            </Link>
          </li>
        ))}
        <li>
          <Link
            href="/planner"
            className="area-tile flex flex-col items-center gap-1.5 rounded-[1.35rem] px-1 py-2.5 text-center"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[1.05rem] bg-purple-100 text-purple-600">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="5" width="16" height="15" rx="2" />
                <path d="M8 3v4M16 3v4M4 10h16" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-[10px] font-semibold leading-tight sm:text-[11px]">Calendar</span>
          </Link>
        </li>
        <li>
          <Link
            href="/areas"
            className="area-tile flex flex-col items-center gap-1.5 rounded-[1.35rem] px-1 py-2.5 text-center"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-[1.05rem] bg-beige-100 text-muted">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
                <circle cx="7" cy="7" r="1.6" />
                <circle cx="12" cy="7" r="1.6" />
                <circle cx="17" cy="7" r="1.6" />
                <circle cx="7" cy="12" r="1.6" />
                <circle cx="12" cy="12" r="1.6" />
                <circle cx="17" cy="12" r="1.6" />
                <circle cx="7" cy="17" r="1.6" />
                <circle cx="12" cy="17" r="1.6" />
                <circle cx="17" cy="17" r="1.6" />
              </svg>
            </span>
            <span className="text-[10px] font-semibold leading-tight sm:text-[11px]">More</span>
          </Link>
        </li>
      </ul>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <section className="surface-card rounded-[1.35rem] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-green-100 text-green-700">
              <ListChecks className="h-3 w-3" />
            </span>
            Tasks
          </p>
          <p className="mt-1 font-serif text-2xl">
            {doneCount} / {tasks.length}
          </p>
          <p className="text-[11px] text-muted">Completed</p>
        </section>
        <section className="surface-card rounded-[1.35rem] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#fff1e6] text-orange-400">
              <Flame className="h-3 w-3" />
            </span>
            Streak
          </p>
          <p className="mt-1 font-serif text-2xl">{streak}</p>
          <p className="text-[11px] text-muted">
            {streak === 1 ? "day" : "days"}
            {streak > 0 ? " · Keep it up" : ""}
          </p>
        </section>
        <section className="surface-card rounded-[1.35rem] p-3">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-purple-100 text-purple-600">
              <Utensils className="h-3 w-3" />
            </span>
            Calories
          </p>
          <p className="mt-1 font-serif text-lg leading-6">Later</p>
          <p className="text-[11px] text-muted">Not connected</p>
        </section>
      </div>

      <Link href="/progress" className="surface-card mb-4 block rounded-[1.6rem] p-4">
        <div className="flex items-center gap-4">
          <div
            className="grid h-[5.25rem] w-[5.25rem] shrink-0 place-items-center rounded-full"
            style={{
              background: `conic-gradient(#4f9a62 ${week.percent}%, #efe4da 0)`,
            }}
          >
            <div className="grid h-[3.7rem] w-[3.7rem] place-items-center rounded-full bg-surface text-center">
              <span className="font-serif text-lg leading-none">{week.percent}%</span>
              <span className="mt-0.5 text-[9px] font-semibold text-muted">Weekly</span>
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">This Week</p>
              <ChevronRight className="h-4 w-4 text-muted" />
            </div>
            <p className="text-sm text-muted">
              {week.completed} of {week.planned} planned items completed
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-beige-100">
              <div
                className="progress-fill h-full rounded-full bg-green-700"
                style={{ width: `${week.percent}%` }}
              />
            </div>
            <div className="mt-3 flex justify-between gap-1">
              {week.days.map((day, index) => {
                const dayDone =
                  store.completions.some((completion) => completion.completedOn === day) ||
                  store.habitEntries.some((entry) => entry.date === day && entry.value > 0);
                return (
                  <div key={day} className="flex flex-1 flex-col items-center gap-1">
                    <span
                      className={`grid h-6 w-6 place-items-center rounded-full text-[10px] ${
                        dayDone
                          ? "bg-green-700 text-white"
                          : "border border-line bg-surface text-muted"
                      }`}
                    >
                      {dayDone ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : ""}
                    </span>
                    <span className="text-[10px] text-muted">{weekdayLabels[index]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Link>

      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          body="Add a task to start Today. Nothing here is sample data."
          icon="leaf"
        />
      ) : (
        <section className="surface-card rounded-[1.6rem] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl">Today&apos;s Tasks</h2>
            <p className="text-sm text-muted">
              {doneCount} of {tasks.length} done
            </p>
          </div>
          <ul className="space-y-1">
            {tasks.map((task) => {
              const done = isCompleteToday(task.id);
              const overdue = isOverdue(task);
              const mark = AREA_MARKS[task.area];
              return (
                <li key={task.id} className="flex items-center gap-3 rounded-2xl px-1 py-2.5">
                  <button
                    type="button"
                    aria-pressed={done}
                    aria-label={done ? `Undo ${task.title}` : `Complete ${task.title}`}
                    onClick={() => (done ? undoTask(task.id) : completeTask(task.id))}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[0.45rem] border ${
                      done ? "border-green-700 bg-green-700 text-white" : "border-line bg-background"
                    }`}
                  >
                    {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : ""}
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
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
                    style={{ background: mark.soft, color: mark.solid }}
                  >
                    <AreaIcon area={task.area} size="xs" />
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
            className="mt-3 w-full rounded-2xl border border-dashed border-line py-2.5 text-sm font-semibold text-muted"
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

      <section className="surface-card mt-4 rounded-[1.6rem] p-4">
        <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-serif text-xl">
            <Trophy className="h-5 w-5 text-amber-500" />
            Achievements
          </h2>
          <Link href="/progress" className="text-sm font-semibold text-purple-600">
            View all
          </Link>
        </div>
        {unlockedBadges.length === 0 ? (
          <p className="text-sm text-muted">
            No badges yet. They unlock from recorded tasks, habits, and goals.
          </p>
        ) : (
          <ul className="grid grid-cols-3 gap-2">
            {unlockedBadges.slice(0, 3).map((badge) => (
              <li key={badge.id} className="rounded-2xl bg-beige-50 px-2 py-3 text-center">
                <span className="mx-auto mb-2 grid h-14 w-14 place-items-center rounded-full bg-green-100 text-2xl text-green-700">
                  ★
                </span>
                <p className="text-xs font-semibold leading-4">{badge.name}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {dueCare.length > 0 || familySoon.length > 0 ? (
        <section className="surface-card mt-4 rounded-[1.6rem] p-4">
          <h2 className="font-serif text-xl">Care and family</h2>
          {dueCare.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {dueCare.map((item) => {
                const last = lastCareLog(store.careLogs, item.id);
                return (
                  <li key={item.id} className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{item.title}</p>
                      <p className="text-xs text-muted">
                        {careDueState(item, today) === "overdue" ? "Overdue" : "Due today"}
                        {last ? ` · last done ${formatLongDate(last.completedOn)}` : ""}
                        {!item.intervalDays ? " · set the next date on Pets" : ""}
                      </p>
                    </div>
                    {item.intervalDays ? (
                      <button
                        type="button"
                        onClick={() => completeCareItem(item.id)}
                        className="text-sm font-semibold text-green-700"
                      >
                        Done
                      </button>
                    ) : (
                      <Link href="/pets" className="text-sm font-semibold text-green-700">
                        Open
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {familySoon.length > 0 ? (
            <ul className="mt-3 space-y-2">
              {familySoon.map((item) => (
                <li key={item.id}>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-xs text-muted">
                    {familyDateOccursOn(item, today)
                      ? "Today"
                      : formatLongDate(nextFamilyOccurrence(item, today))}
                    {item.repeatYearly ? " · Every year" : ""}
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <CalendarEvents compact />

      <div className="mt-4">
        <HabitList />
      </div>

      {visibleGoals.length > 0 ? (
        <section className="surface-card mb-4 rounded-[1.6rem] p-4">
          <h2 className="font-serif text-xl">Goals</h2>
          <ul className="mt-3 space-y-3">
            {visibleGoals.map((goal) => (
              <li key={goal.id}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold">{goal.title}</p>
                  <p className="text-sm text-muted">
                    {goal.current} / {goal.target} {goal.unit}
                  </p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-beige-100">
                  <div
                    className="progress-fill h-full rounded-full bg-green-700"
                    style={{ width: `${goalProgress(goal)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
