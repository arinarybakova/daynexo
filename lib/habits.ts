import { addDays } from "@/lib/dates";
import { currentStreak } from "@/lib/progress";
import {
  createId,
  type BadgeUnlock,
  type Goal,
  type Habit,
  type HabitEntry,
  type TaskStore,
} from "@/lib/tasks";

export const BADGES = [
  {
    id: "first-check-in",
    name: "First check-in",
    description: "Complete a task or habit for the first time.",
  },
  {
    id: "seven-day-streak",
    name: "7-day consistency",
    description: "Record activity on 7 days in a row.",
  },
  {
    id: "ten-completions",
    name: "Ten completions",
    description: "Complete 10 tasks.",
  },
  {
    id: "first-goal",
    name: "Goal started",
    description: "Create your first goal.",
  },
  {
    id: "goal-reached",
    name: "Goal reached",
    description: "Reach a goal target.",
  },
] as const;

export type BadgeId = (typeof BADGES)[number]["id"];

export function isActiveHabit(habit: Habit): boolean {
  return habit.status === "active";
}

export function habitEntryFor(
  entries: HabitEntry[],
  habitId: string,
  date: string,
): HabitEntry | undefined {
  return entries.find((entry) => entry.habitId === habitId && entry.date === date);
}

export function habitDoneOn(habit: Habit, entries: HabitEntry[], date: string): boolean {
  const entry = habitEntryFor(entries, habit.id, date);
  if (!entry) {
    return false;
  }

  if (habit.kind === "binary") {
    return entry.value >= 1;
  }

  return habit.target > 0 ? entry.value >= habit.target : entry.value > 0;
}

export function goalProgress(goal: Goal): number {
  if (goal.target <= 0) {
    return 0;
  }

  return Math.min(100, Math.round((goal.current / goal.target) * 100));
}

export function applyGoalDelta(goals: Goal[], goalId: string | undefined, delta: number): Goal[] {
  if (!goalId || delta === 0) {
    return goals;
  }

  return goals.map((goal) => {
    if (goal.id !== goalId || goal.status === "archived") {
      return goal;
    }

    const current = Math.max(0, goal.current + delta);
    let status = goal.status;
    if (current >= goal.target && goal.status === "active") {
      status = "completed";
    } else if (current < goal.target && goal.status === "completed") {
      status = "active";
    }

    return { ...goal, current, status };
  });
}

export function applyGoalProgressFromHabit(
  goals: Goal[],
  habit: Habit,
  previousValue: number,
  nextValue: number,
): Goal[] {
  return applyGoalDelta(goals, habit.goalId, nextValue - previousValue);
}

function longestStreak(store: TaskStore, today: string): number {
  const days = new Set([
    ...store.completions.map((completion) => completion.completedOn),
    ...store.habitEntries.filter((entry) => entry.value > 0).map((entry) => entry.date),
    ...store.careLogs.map((log) => log.completedOn),
  ]);
  let best = 0;
  let run = 0;
  let cursor = today;

  for (let index = 0; index < 400; index += 1) {
    if (days.has(cursor)) {
      run += 1;
      best = Math.max(best, run);
    } else if (cursor !== today) {
      run = 0;
    }
    cursor = addDays(cursor, -1);
  }

  return Math.max(best, currentStreak(store, today));
}

export function evaluateBadges(store: TaskStore, today: string): BadgeUnlock[] {
  const unlocked = new Map(store.badges.map((badge) => [badge.id, badge]));
  const now = new Date().toISOString();

  function unlock(id: BadgeId) {
    if (!unlocked.has(id)) {
      unlocked.set(id, { id, unlockedOn: today, unlockedAt: now });
    }
  }

  if (
    store.completions.length > 0 ||
    store.habitEntries.some((entry) => entry.value > 0)
  ) {
    unlock("first-check-in");
  }

  if (store.completions.length >= 10) {
    unlock("ten-completions");
  }

  if (longestStreak(store, today) >= 7) {
    unlock("seven-day-streak");
  }

  if (store.goals.length > 0) {
    unlock("first-goal");
  }

  if (store.goals.some((goal) => goal.current >= goal.target && goal.target > 0)) {
    unlock("goal-reached");
  }

  return [...unlocked.values()];
}

export function withEvaluatedBadges(store: TaskStore, today: string): TaskStore {
  return { ...store, badges: evaluateBadges(store, today) };
}

export function createHabitEntry(
  habitId: string,
  date: string,
  value: number,
): HabitEntry {
  return {
    id: createId(),
    habitId,
    date,
    value,
    recordedAt: new Date().toISOString(),
  };
}
