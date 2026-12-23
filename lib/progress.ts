import { addDays, daysInRange, startOfWeek } from "@/lib/dates";
import { isActiveTask, isDueOn, type TaskStore } from "@/lib/tasks";

export function completionDays(store: TaskStore): Set<string> {
  return new Set([
    ...store.completions.map((completion) => completion.completedOn),
    ...(store.habitEntries ?? [])
      .filter((entry) => entry.value > 0)
      .map((entry) => entry.date),
    ...(store.careLogs ?? []).map((log) => log.completedOn),
  ]);
}

export function currentStreak(store: TaskStore, today: string): number {
  const days = completionDays(store);
  let cursor = days.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (days.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export type ProgressRange = "week" | "month" | "30days";

export function rangeBounds(today: string, range: ProgressRange) {
  if (range === "month") {
    return { start: `${today.slice(0, 8)}01`, end: today };
  }

  if (range === "30days") {
    return { start: addDays(today, -29), end: today };
  }

  const start = startOfWeek(today);
  return { start, end: addDays(start, 6) };
}

export function completionsInRange(store: TaskStore, start: string, end: string) {
  return store.completions.filter(
    (completion) => completion.completedOn >= start && completion.completedOn <= end,
  );
}

export function activityByDay(store: TaskStore, start: string, end: string) {
  return daysInRange(start, end).map((day) => ({
    day,
    count:
      store.completions.filter((completion) => completion.completedOn === day).length +
      store.habitEntries.filter((entry) => entry.date === day && entry.value > 0).length +
      store.careLogs.filter((log) => log.completedOn === day).length,
  }));
}

export function weekPlanStats(store: TaskStore, today: string) {
  const weekStart = startOfWeek(today);
  const weekEnd = addDays(weekStart, 6);
  const days = daysInRange(weekStart, weekEnd);
  let planned = 0;
  let completed = 0;

  for (const day of days) {
    const due = store.tasks.filter((task) => isActiveTask(task) && isDueOn(task, day));
    planned += due.length;
    completed += due.filter((task) =>
      store.completions.some(
        (completion) => completion.taskId === task.id && completion.completedOn === day,
      ),
    ).length;
  }

  return {
    weekStart,
    weekEnd,
    days,
    planned,
    completed,
    percent: planned === 0 ? 0 : Math.round((completed / planned) * 100),
  };
}
