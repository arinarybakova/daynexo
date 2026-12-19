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

export function formatLongDate(value: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(parseLocalDate(value));
}
