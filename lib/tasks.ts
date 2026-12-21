import { daysBetween, parseLocalDate } from "@/lib/dates";

export const TASK_STORE_KEY = "my-life.tasks.v1";

export const AREAS = [
  "Health",
  "Family",
  "Pets",
  "Career",
  "Business",
  "Home",
  "Finances",
] as const;

export type AreaName = (typeof AREAS)[number];

export type RecurrenceKind = "once" | "daily" | "weekly" | "monthly" | "custom";

export type Recurrence = {
  kind: RecurrenceKind;
  weekday: number;
  monthDay: number;
  intervalDays: number;
};

export type Task = {
  id: string;
  title: string;
  area: AreaName;
  recurrence: Recurrence;
  startDate: string;
  createdAt: string;
};

export type Completion = {
  id: string;
  taskId: string;
  completedAt: string;
  completedOn: string;
};

export type TaskStore = {
  tasks: Task[];
  completions: Completion[];
};

export const EMPTY_STORE: TaskStore = { tasks: [], completions: [] };

export function createId(): string {
  return crypto.randomUUID();
}

export function defaultRecurrence(kind: RecurrenceKind, today = new Date()): Recurrence {
  return {
    kind,
    weekday: today.getDay(),
    monthDay: today.getDate(),
    intervalDays: 2,
  };
}

export function readStore(): TaskStore {
  if (typeof window === "undefined") {
    return EMPTY_STORE;
  }

  try {
    const raw = window.localStorage.getItem(TASK_STORE_KEY);
    if (!raw) {
      return EMPTY_STORE;
    }

    const parsed = JSON.parse(raw) as TaskStore;
    return {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
    };
  } catch {
    return EMPTY_STORE;
  }
}

export function writeStore(store: TaskStore) {
  window.localStorage.setItem(TASK_STORE_KEY, JSON.stringify(store));
}

export function isDueOn(task: Task, date: string): boolean {
  if (date < task.startDate) {
    return false;
  }

  const current = parseLocalDate(date);

  switch (task.recurrence.kind) {
    case "once":
      return date === task.startDate;
    case "daily":
      return true;
    case "weekly":
      return current.getDay() === task.recurrence.weekday;
    case "monthly":
      return current.getDate() === task.recurrence.monthDay;
    case "custom": {
      const interval = Math.max(1, task.recurrence.intervalDays);
      return daysBetween(task.startDate, date) % interval === 0;
    }
  }
}

export function completionFor(
  completions: Completion[],
  taskId: string,
  date: string,
): Completion | undefined {
  return completions.find(
    (completion) => completion.taskId === taskId && completion.completedOn === date,
  );
}

export function isOverdueOnce(task: Task, completions: Completion[], today: string): boolean {
  return (
    task.recurrence.kind === "once" &&
    task.startDate < today &&
    !completions.some((completion) => completion.taskId === task.id)
  );
}

export function todayTasks(store: TaskStore, today: string) {
  return store.tasks
    .filter((task) => {
      const doneToday = Boolean(completionFor(store.completions, task.id, today));
      return doneToday || isDueOn(task, today) || isOverdueOnce(task, store.completions, today);
    })
    .sort((left, right) => {
      const leftDone = Number(Boolean(completionFor(store.completions, left.id, today)));
      const rightDone = Number(Boolean(completionFor(store.completions, right.id, today)));
      return leftDone - rightDone;
    });
}

export function recurrenceLabel(task: Task, today: string): string {
  switch (task.recurrence.kind) {
    case "once":
      return task.startDate === today ? "Today" : "One-time";
    case "daily":
      return "Daily";
    case "weekly":
      return "Weekly";
    case "monthly":
      return "Monthly";
    case "custom":
      return `Every ${task.recurrence.intervalDays} days`;
  }
}
