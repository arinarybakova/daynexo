import { addDays } from "@/lib/dates";

export const CARE_KINDS = [
  "feeding",
  "water",
  "litter",
  "brushing",
  "nails",
  "ears",
  "wash",
  "bowls",
  "parasite",
  "vaccine",
  "vet",
  "custom",
] as const;

export type CareKind = (typeof CARE_KINDS)[number];
export type CareStatus = "active" | "archived";
export type PetStatus = "active" | "archived";

export type PetProfile = {
  id: string;
  name: string;
  notes: string;
  createdAt: string;
  status: PetStatus;
};

export type CareItem = {
  id: string;
  title: string;
  kind: CareKind;
  petIds: string[];
  intervalDays: number | null;
  nextDueOn: string;
  notes: string;
  createdAt: string;
  status: CareStatus;
};

export type CareLog = {
  id: string;
  careItemId: string;
  completedOn: string;
  completedAt: string;
  previousNextDueOn?: string;
};

export type FamilyDate = {
  id: string;
  title: string;
  date: string;
  repeatYearly: boolean;
  notes: string;
  createdAt: string;
};

export const CARE_TEMPLATES: {
  kind: CareKind;
  title: string;
  intervalDays: number | null;
  medical: boolean;
}[] = [
  { kind: "feeding", title: "Feeding", intervalDays: 1, medical: false },
  { kind: "water", title: "Fresh water", intervalDays: 1, medical: false },
  { kind: "litter", title: "Litter box", intervalDays: 1, medical: false },
  { kind: "brushing", title: "Brushing", intervalDays: 7, medical: false },
  { kind: "nails", title: "Nail trimming", intervalDays: null, medical: false },
  { kind: "ears", title: "Check ears, eyes, and paws", intervalDays: null, medical: false },
  { kind: "wash", title: "Wash beds and blankets", intervalDays: null, medical: false },
  { kind: "bowls", title: "Clean bowls and toys", intervalDays: null, medical: false },
  { kind: "parasite", title: "Parasite prevention", intervalDays: null, medical: true },
  { kind: "vaccine", title: "Vaccination", intervalDays: null, medical: true },
  { kind: "vet", title: "Vet appointment", intervalDays: null, medical: true },
];

export function careKindLabel(kind: CareKind): string {
  return CARE_TEMPLATES.find((item) => item.kind === kind)?.title ?? "Care";
}

export function lastCareLog(logs: CareLog[], careItemId: string): CareLog | undefined {
  return logs
    .filter((log) => log.careItemId === careItemId)
    .slice()
    .sort((left, right) => right.completedAt.localeCompare(left.completedAt))[0];
}

export function careDueState(item: CareItem, today: string): "overdue" | "today" | "upcoming" {
  if (item.nextDueOn < today) {
    return "overdue";
  }
  if (item.nextDueOn === today) {
    return "today";
  }
  return "upcoming";
}

export function nextDueAfterCompletion(
  item: CareItem,
  completedOn: string,
  chosenNextDue?: string,
): string {
  if (chosenNextDue) {
    return chosenNextDue;
  }

  if (item.intervalDays && item.intervalDays > 0) {
    return addDays(completedOn, item.intervalDays);
  }

  return item.nextDueOn;
}

function occurrenceInYear(item: FamilyDate, year: number): string {
  const monthDay = item.date.slice(5);
  const [month, day] = monthDay.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const safeDay = Math.min(day, lastDay);
  return `${year}-${String(month).padStart(2, "0")}-${String(safeDay).padStart(2, "0")}`;
}

export function familyDateOccursOn(item: FamilyDate, day: string): boolean {
  if (item.repeatYearly) {
    return occurrenceInYear(item, Number(day.slice(0, 4))) === day;
  }

  return item.date === day;
}

export function nextFamilyOccurrence(item: FamilyDate, today: string): string {
  if (!item.repeatYearly) {
    return item.date;
  }

  const year = Number(today.slice(0, 4));
  const thisYear = occurrenceInYear(item, year);
  return thisYear >= today ? thisYear : occurrenceInYear(item, year + 1);
}

export function upcomingFamilyDates(dates: FamilyDate[], today: string, withinDays = 14): FamilyDate[] {
  const end = addDays(today, withinDays);
  return dates
    .filter((item) => {
      if (!item.repeatYearly) {
        return item.date >= today && item.date <= end;
      }

      let cursor = today;
      while (cursor <= end) {
        if (familyDateOccursOn(item, cursor)) {
          return true;
        }
        cursor = addDays(cursor, 1);
      }
      return false;
    })
    .slice()
    .sort((left, right) =>
      nextFamilyOccurrence(left, today).localeCompare(nextFamilyOccurrence(right, today)),
    );
}

export function normalizePets(value: unknown): PetProfile[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is PetProfile => {
    return Boolean(item && typeof item === "object" && typeof (item as PetProfile).id === "string");
  });
}

export function normalizeCareItems(value: unknown): CareItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((item): item is CareItem => {
      return Boolean(item && typeof item === "object" && typeof (item as CareItem).id === "string");
    })
    .map((item) => ({
      ...item,
      petIds: Array.isArray(item.petIds) ? item.petIds : [],
      intervalDays:
        typeof item.intervalDays === "number" && item.intervalDays > 0 ? item.intervalDays : null,
      notes: typeof item.notes === "string" ? item.notes : "",
      status: item.status === "archived" ? "archived" : "active",
    }));
}

export function normalizeCareLogs(value: unknown): CareLog[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is CareLog => {
    return Boolean(item && typeof item === "object" && typeof (item as CareLog).id === "string");
  });
}

export function normalizeFamilyDates(value: unknown): FamilyDate[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.filter((item): item is FamilyDate => {
    return Boolean(item && typeof item === "object" && typeof (item as FamilyDate).id === "string");
  });
}
