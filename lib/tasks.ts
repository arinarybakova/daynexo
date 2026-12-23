import {
  normalizeCareItems,
  normalizeCareLogs,
  normalizeFamilyDates,
  normalizePets,
  type CareItem,
  type CareLog,
  type FamilyDate,
  type PetProfile,
} from "@/lib/care";
import { addDays, daysBetween, daysInMonth, parseLocalDate } from "@/lib/dates";

export const TASK_STORE_KEY = "daynexo.tasks.v1";
export const LEGACY_TASK_STORE_KEY = "my-life.tasks.v1";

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

export type ScheduleRevision = {
  fromDate: string;
  recurrence: Recurrence;
  startDate: string;
};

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
  schedule?: ScheduleRevision[];
  tags?: string[];
  goalId?: string;
};

export type Completion = {
  id: string;
  taskId: string;
  completedAt: string;
  completedOn: string;
};

export type HabitKind = "binary" | "numeric";
export type HabitStatus = "active" | "paused" | "archived";
export type GoalStatus = "active" | "paused" | "archived" | "completed";

export type Habit = {
  id: string;
  title: string;
  area: AreaName;
  kind: HabitKind;
  unit: string;
  target: number;
  startDate: string;
  createdAt: string;
  status: HabitStatus;
  goalId?: string;
};

export type HabitEntry = {
  id: string;
  habitId: string;
  date: string;
  value: number;
  recordedAt: string;
};

export type Goal = {
  id: string;
  title: string;
  area: AreaName;
  target: number;
  unit: string;
  current: number;
  createdAt: string;
  status: GoalStatus;
};

export type BadgeUnlock = {
  id: string;
  unlockedOn: string;
  unlockedAt: string;
};

export type TaskStore = {
  tasks: Task[];
  completions: Completion[];
  habits: Habit[];
  habitEntries: HabitEntry[];
  goals: Goal[];
  badges: BadgeUnlock[];
  pets: PetProfile[];
  careItems: CareItem[];
  careLogs: CareLog[];
  familyDates: FamilyDate[];
};

export const EMPTY_STORE: TaskStore = {
  tasks: [],
  completions: [],
  habits: [],
  habitEntries: [],
  goals: [],
  badges: [],
  pets: [],
  careItems: [],
  careLogs: [],
  familyDates: [],
};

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
    const current = window.localStorage.getItem(TASK_STORE_KEY);
    const legacy = current ? null : window.localStorage.getItem(LEGACY_TASK_STORE_KEY);
    const raw = current ?? legacy;
    if (!raw) {
      return EMPTY_STORE;
    }

    const parsed = JSON.parse(raw) as Partial<TaskStore>;
    const store = {
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks.map(normalizeTask) : [],
      completions: Array.isArray(parsed.completions) ? parsed.completions : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      habitEntries: Array.isArray(parsed.habitEntries) ? parsed.habitEntries : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      pets: normalizePets(parsed.pets),
      careItems: normalizeCareItems(parsed.careItems),
      careLogs: normalizeCareLogs(parsed.careLogs),
      familyDates: normalizeFamilyDates(parsed.familyDates),
    };

    if (legacy) {
      writeStore(store);
    }

    return store;
  } catch {
    return EMPTY_STORE;
  }
}

export function writeStore(store: TaskStore) {
  window.localStorage.setItem(TASK_STORE_KEY, JSON.stringify(store));
  window.localStorage.removeItem(LEGACY_TASK_STORE_KEY);
}

export function parseTags(value: string): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];

  for (const part of value.split(",")) {
    const tag = part.trim();
    if (!tag) {
      continue;
    }

    const key = tag.toLowerCase();
    if (seen.has(key)) {
      continue;
    }

    seen.add(key);
    tags.push(tag);
  }

  return tags;
}

export function taskTags(task: Task): string[] {
  return Array.isArray(task.tags) ? parseTags(task.tags.join(",")) : [];
}

export function formatTags(task: Task): string {
  return taskTags(task).join(" · ");
}

export function normalizeTask(task: Task): Task {
  return {
    ...task,
    status: task.status ?? "active",
    tags: taskTags(task),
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

export function scheduleOf(task: Task): ScheduleRevision[] {
  if (task.schedule && task.schedule.length > 0) {
    return task.schedule;
  }

  return [
    {
      fromDate: task.startDate,
      recurrence: task.recurrence,
      startDate: task.startDate,
    },
  ];
}

export function revisionFor(task: Task, date: string): ScheduleRevision {
  const schedule = scheduleOf(task);
  let chosen = schedule[0];

  for (const revision of schedule) {
    if (revision.fromDate <= date) {
      chosen = revision;
    }
  }

  return chosen;
}

export function recurrenceChanged(left: Recurrence, right: Recurrence): boolean {
  return (
    left.kind !== right.kind ||
    left.weekday !== right.weekday ||
    left.monthDay !== right.monthDay ||
    left.intervalDays !== right.intervalDays
  );
}

export function withUpdatedSchedule(
  task: Task,
  recurrence: Recurrence,
  today: string,
): Pick<Task, "recurrence" | "schedule"> {
  if (!recurrenceChanged(task.recurrence, recurrence)) {
    return { recurrence: task.recurrence, schedule: task.schedule };
  }

  const previous = scheduleOf(task);
  const startDate =
    recurrence.kind === "custom" || recurrence.kind === "once" ? today : task.startDate;

  return {
    recurrence,
    schedule: [
      ...previous,
      {
        fromDate: today,
        recurrence,
        startDate,
      },
    ],
  };
}

export function isDueOn(task: Task, date: string): boolean {
  const revision = revisionFor(task, date);
  if (date < revision.startDate || date < task.startDate) {
    return false;
  }

  const current = parseLocalDate(date);

  switch (revision.recurrence.kind) {
    case "once":
      return date === revision.startDate;
    case "daily":
      return true;
    case "weekly":
      return current.getDay() === revision.recurrence.weekday;
    case "monthly": {
      const dueDay = Math.min(revision.recurrence.monthDay, daysInMonth(date));
      return current.getDate() === dueDay;
    }
    case "custom": {
      const interval = Math.max(1, revision.recurrence.intervalDays);
      return daysBetween(revision.startDate, date) % interval === 0;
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
    revisionFor(task, today).recurrence.kind === "once" &&
    task.startDate < today &&
    !completions.some((completion) => completion.taskId === task.id)
  );
}

export function lastDueBefore(task: Task, today: string): string | null {
  let cursor = addDays(today, -1);

  while (cursor >= task.startDate) {
    if (isDueOn(task, cursor)) {
      return cursor;
    }
    cursor = addDays(cursor, -1);
  }

  return null;
}

export function isOverdue(task: Task, completions: Completion[], today: string): boolean {
  if (!isActiveTask(task)) {
    return false;
  }

  if (isOverdueOnce(task, completions, today)) {
    return true;
  }

  if (revisionFor(task, today).recurrence.kind === "once") {
    return false;
  }

  const lastDue = lastDueBefore(task, today);
  return Boolean(lastDue && !completionFor(completions, task.id, lastDue));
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
      return (
        isDueOn(task, today) ||
        isOverdue(task, store.completions, today)
      );
    })
    .sort((left, right) => {
      const leftDone = Number(Boolean(completionFor(store.completions, left.id, today)));
      const rightDone = Number(Boolean(completionFor(store.completions, right.id, today)));
      return leftDone - rightDone;
    });
}

export function recurrenceLabel(task: Task, today: string): string {
  const recurrence = revisionFor(task, today).recurrence;

  switch (recurrence.kind) {
    case "once":
      return task.startDate === today ? "Today" : "One-time";
    case "daily":
      return "Daily";
    case "weekly":
      return "Weekly";
    case "monthly":
      return "Monthly";
    case "custom":
      return `Every ${recurrence.intervalDays} days`;
  }
}
