export function toLocalDate(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function daysBetween(start: string, end: string): number {
  const startMs = parseLocalDate(start).getTime();
  const endMs = parseLocalDate(end).getTime();
  return Math.round((endMs - startMs) / 86_400_000);
}

export function addDays(value: string, amount: number): string {
  const date = parseLocalDate(value);
  date.setDate(date.getDate() + amount);
  return toLocalDate(date);
}

export function daysInMonth(value: string): number {
  const date = parseLocalDate(value);
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
}

export function formatLongDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseLocalDate(value));
}

export function formatShortDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(parseLocalDate(value));
}

export function formatRecordedAt(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatMonthYear(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(parseLocalDate(value));
}

export function formatWeekRange(start: string): string {
  const end = addDays(start, 6);
  const startDate = parseLocalDate(start);
  const endDate = parseLocalDate(end);

  if (start.slice(0, 7) === end.slice(0, 7)) {
    return `${startDate.getDate()}–${endDate.getDate()} ${formatMonthYear(start)}`;
  }

  const startLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(startDate);
  const endLabel = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(endDate);
  return `${startLabel} – ${endLabel}`;
}

export function addMonths(value: string, amount: number): string {
  const date = parseLocalDate(value);
  date.setMonth(date.getMonth() + amount);
  return toLocalDate(date);
}

export function startOfMonth(value: string): string {
  const date = parseLocalDate(value);
  return toLocalDate(new Date(date.getFullYear(), date.getMonth(), 1));
}

export function endOfMonth(value: string): string {
  const start = startOfMonth(value);
  return `${start.slice(0, 8)}${String(daysInMonth(start)).padStart(2, "0")}`;
}

export function startOfWeek(value: string): string {
  const date = parseLocalDate(value);
  const mondayOffset = (date.getDay() + 6) % 7;
  date.setDate(date.getDate() - mondayOffset);
  return toLocalDate(date);
}

export function daysInRange(start: string, end: string): string[] {
  const days: string[] = [];
  let cursor = start;

  while (cursor <= end) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }

  return days;
}

export function monthGrid(value: string): string[] {
  const first = parseLocalDate(startOfMonth(value));
  const mondayOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first);
  gridStart.setDate(first.getDate() - mondayOffset);

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    return toLocalDate(day);
  });
}

export function isSameMonth(date: string, month: string): boolean {
  return date.slice(0, 7) === month.slice(0, 7);
}
