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

export type TaskStatus = "active" | "paused" | "archived";

export type Task = {
  id: string;
  title: string;
  area: AreaName;
  recurrence: Recurrence;
  startDate: string;
  createdAt: string;
  status?: TaskStatus;
  pausedOn?: string;
  archivedOn?: string;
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
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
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
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map(normalizeTask) : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
    };
  } catch {
    return EMPTY_STORE;
  }
}

export function writeStore(store: TaskStore) {
  window.localStorage.setItem(TASK_STORE_KEY, JSON.stringify(store));
}

export function normalizeTask(task: Task): Task {
  return {
    ...task,
    status: task.status ?? "active",
  };
}

export function taskStatus(task: Task): TaskStatus {
  return task.status ?? "active";
}

export function isActiveTask(task: Task): boolean {
  return taskStatus(task) === "active";
}

export function showsAsPlanned(task: Task, day: string, today: string): boolean {
  if (!isDueOn(task, day)) {
    return false;
  }

  if (isActiveTask(task)) {
    return true;
  }

  const stoppedOn = task.archivedOn ?? task.pausedOn;
  if (stoppedOn) {
    return day < stoppedOn;
  }

  return day < today;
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
      if (doneToday) {
        return true;
      }
      if (!isActiveTask(task)) {
        return false;
      }
      return isDueOn(task, today) || isOverdueOnce(task, store.completions, today);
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
