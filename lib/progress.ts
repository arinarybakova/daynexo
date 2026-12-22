import { addDays, daysInRange, startOfWeek } from "@/lib/dates";
import { isActiveTask, isDueOn, type TaskStore } from "@/lib/tasks";

export function completionDays(store: TaskStore): Set<string> {
  return new Set([
    ...store.completions.map((completion) => completion.completedOn),
    ...(store.habitEntries ?? [])
      .filter((entry) => entry.value > 0)
      .map((entry) => entry.date),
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
