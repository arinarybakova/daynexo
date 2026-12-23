"use client";

import { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CalendarEvents } from "@/components/calendar/calendar-events";
import { AreaIcon } from "@/components/ui/area-icon";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { EmptyState } from "@/components/ui/empty-state";
import { useProfile } from "@/components/profile/profile-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { AREA_MARKS } from "@/lib/area-marks";
import {
  addDays,
  addMonths,
  daysBetween,
  daysInRange,
  endOfMonth,
  formatLongDate,
  formatMonthYear,
  formatRecordedAt,
  formatWeekRange,
  isSameMonth,
  monthGrid,
  parseLocalDate,
  startOfMonth,
  startOfWeek,
} from "@/lib/dates";
import {
  AREAS,
  completionFor,
  isActiveTask,
  isDueOn,
  formatTags,
  showsAsPlanned,
  taskTags,
  type AreaName,
  type Task,
} from "@/lib/tasks";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type AreaFilter = "All" | AreaName;
type StatusFilter = "All" | "Planned" | "Completed" | "Overdue";
type PlannerView = "Month" | "Week" | "Agenda";
type RangeFilter = "All dates" | "This week" | "This month" | "Custom";
type SortOrder = "Newest first" | "Oldest first";

function dayInRange(day: string, from: string, to: string) {
  if (from && to && from > to) {
    return false;
  }

  return (!from || day >= from) && (!to || day <= to);
}

function compareByDirection(left: string, right: string, sort: SortOrder) {
  const result = left.localeCompare(right);
  return sort === "Newest first" ? -result : result;
}

function sortTasksForDay(
  tasks: Task[],
  day: string,
  sort: SortOrder,
  completions: { taskId: string; completedOn: string; completedAt: string }[],
) {
  return tasks.slice().sort((left, right) => {
    const leftDone = completions.find(
      (completion) => completion.taskId === left.id && completion.completedOn === day,
    );
    const rightDone = completions.find(
      (completion) => completion.taskId === right.id && completion.completedOn === day,
    );

    if (leftDone && rightDone) {
      const byTime = compareByDirection(leftDone.completedAt, rightDone.completedAt, sort);
      if (byTime !== 0) {
        return byTime;
      }
    }

    const byCreated = compareByDirection(left.createdAt, right.createdAt, sort);
    if (byCreated !== 0) {
      return byCreated;
    }

    return left.title.localeCompare(right.title);
  });
}

function areaFromParam(value: string | null): AreaFilter {
  return AREAS.includes(value as AreaName) ? (value as AreaName) : "All";
}

function selectedDayParts(value: string) {
  const date = parseLocalDate(value);
  return {
    weekday: new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(date),
    day: date.getDate(),
    month: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date),
  };
}

function DayDots({ planned, completed }: { planned: Task[]; completed: Task[] }) {
  const marks = [
    ...planned.slice(0, 3).map((task) => AREA_MARKS[task.area].solid),
    ...(completed.length > 0 ? ["#4f9a62"] : []),
  ].slice(0, 4);

  if (marks.length === 0) {
    return <span className="mt-1 block h-1.5" />;
  }

  return (
    <span className="mt-1 flex justify-center gap-0.5">
      {marks.map((color, index) => (
        <span
          key={`${color}-${index}`}
          className="h-1.5 w-1.5 rounded-full"
          style={{ background: color }}
        />
      ))}
    </span>
  );
}

function matchesArea(task: Task | undefined, filter: AreaFilter) {
  return filter === "All" || task?.area === filter;
}

function matchesTag(task: Task | undefined, filter: string) {
  if (filter === "All" || !task) {
    return filter === "All";
  }

  return taskTags(task).some((tag) => tag.toLowerCase() === filter.toLowerCase());
}

function matchesSearch(task: Task | undefined, query: string) {
  if (!task) {
    return false;
  }

  const needle = query.trim().toLowerCase();
  return needle.length === 0 || task.title.toLowerCase().includes(needle);
}

export function PlannerBoard() {
  const { store, today, completeTask, undoTask, startEdit } = useTasks();
  const { profile } = useProfile();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [moreFilters, setMoreFilters] = useState(false);
  const [month, setMonth] = useState(startOfMonth(today));
  const [weekStart, setWeekStart] = useState(startOfWeek(today));
  const [selected, setSelected] = useState(today);
  const [view, setView] = useState<PlannerView>("Month");
  const [area, setArea] = useState<AreaFilter>(areaFromParam(searchParams.get("area")));
  const [tag, setTag] = useState("All");
  const [status, setStatus] = useState<StatusFilter>("All");
  const [search, setSearch] = useState("");
  const [range, setRange] = useState<RangeFilter>("All dates");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState<SortOrder>("Newest first");

  const days = useMemo(() => monthGrid(month), [month]);
  const weekDays = useMemo(
    () => daysInRange(weekStart, addDays(weekStart, 6)),
    [weekStart],
  );
  const mappedDays = useMemo(
    () => Array.from(new Set([...days, ...weekDays])),
    [days, weekDays],
  );
  const availableTags = useMemo(() => {
    const tags = new Set<string>();
    for (const task of store.tasks) {
      for (const item of taskTags(task)) {
        tags.add(item);
      }
    }
    return ["All", ...Array.from(tags).sort((left, right) => left.localeCompare(right))];
  }, [store.tasks]);
  const rangeBounds = useMemo(() => {
    if (range === "This week") {
      const start = startOfWeek(today);
      return { from: start, to: addDays(start, 6) };
    }

    if (range === "This month") {
      return { from: startOfMonth(today), to: endOfMonth(today) };
    }

    if (range === "Custom") {
      return { from: fromDate, to: toDate };
    }

    return { from: "", to: "" };
  }, [fromDate, range, toDate, today]);
  const filtersActive =
    area !== "All" ||
    tag !== "All" ||
    status !== "All" ||
    search.trim().length > 0 ||
    range !== "All dates";

  const matchesTask = useCallback(
    (task: Task | undefined) =>
      matchesArea(task, area) && matchesTag(task, tag) && matchesSearch(task, search),
    [area, search, tag],
  );

  function chooseArea(next: AreaFilter) {
    setArea(next);
    const params = new URLSearchParams(searchParams.toString());
    if (next === "All") {
      params.delete("area");
    } else {
      params.set("area", next);
    }
    const query = params.toString();
    router.replace(query ? `/planner?${query}` : "/planner");
  }

  function resetFilters() {
    chooseArea("All");
    setTag("All");
    setStatus("All");
    setSearch("");
    setRange("All dates");
    setFromDate("");
    setToDate("");
  }

  const plannedByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const day of mappedDays) {
      const planned = store.tasks.filter(
        (task) => showsAsPlanned(task, day, today) && matchesTask(task),
      );
      const visible =
        !dayInRange(day, rangeBounds.from, rangeBounds.to)
          ? []
          : status === "Completed"
            ? []
            : status === "Overdue"
              ? day < today
                ? planned.filter((task) => !completionFor(store.completions, task.id, day))
                : []
              : planned;
      map.set(day, visible);
    }
    return map;
  }, [mappedDays, matchesTask, rangeBounds, status, store.completions, store.tasks, today]);

  const completedByDay = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const day of mappedDays) {
      const completed = store.completions
        .filter((completion) => completion.completedOn === day)
        .map((completion) => store.tasks.find((task) => task.id === completion.taskId))
        .filter((task): task is Task => matchesTask(task));
      map.set(
        day,
        !dayInRange(day, rangeBounds.from, rangeBounds.to) ||
          status === "Planned" ||
          status === "Overdue"
          ? []
          : completed,
      );
    }
    return map;
  }, [mappedDays, matchesTask, rangeBounds, status, store.completions, store.tasks]);

  const selectedPlanned = sortTasksForDay(
    plannedByDay.get(selected) ?? [],
    selected,
    sort,
    store.completions,
  );
  const selectedCompleted = sortTasksForDay(
    completedByDay.get(selected) ?? [],
    selected,
    sort,
    store.completions,
  );
  const selectedParts = selectedDayParts(selected);
  const selectedDueCount = selectedPlanned.length;
  const selectedDoneCount = selectedPlanned.filter((task) =>
    completionFor(store.completions, task.id, selected),
  ).length;
  const selectedPercent =
    selectedDueCount === 0 ? 0 : Math.round((selectedDoneCount / selectedDueCount) * 100);

  function chooseView(next: PlannerView) {
    setView(next);
    if (next === "Week") {
      setWeekStart(startOfWeek(selected));
    }
    if (next === "Month" || next === "Agenda") {
      setMonth(startOfMonth(selected));
    }
  }

  function shiftWeek(amount: number) {
    const nextStart = addDays(weekStart, amount * 7);
    const weekdayOffset = Math.min(6, Math.max(0, daysBetween(weekStart, selected)));
    setWeekStart(nextStart);
    setSelected(addDays(nextStart, weekdayOffset));
  }

  const filterPanel = (
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold">Filter by Category</p>
          {filtersActive ? (
            <button
              type="button"
              onClick={resetFilters}
              className="text-sm font-semibold text-purple-600"
            >
              Reset
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {(["All", ...AREAS] as AreaFilter[]).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => chooseArea(item)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${
                area === item ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
              }`}
            >
              {item !== "All" ? <AreaIcon area={item} size="xs" /> : null}
              {item}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setMoreFilters((open) => !open)}
          className="mt-3 text-sm font-semibold text-green-700"
        >
          {moreFilters ? "Hide extra filters" : "More filters"}
        </button>
        {moreFilters ? (
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap gap-2">
              {(["All", "Planned", "Completed", "Overdue"] as StatusFilter[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setStatus(item)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    status === item ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            {availableTags.length > 1 ? (
              <div className="flex flex-wrap gap-2">
                {availableTags.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setTag(item)}
                    className={`rounded-full px-3 py-1.5 text-sm ${
                      tag === item ? "bg-purple-600 text-white" : "bg-purple-100 text-ink"
                    }`}
                  >
                    {item === "All" ? "All tags" : item}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {(["All dates", "This week", "This month", "Custom"] as RangeFilter[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setRange(item)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    range === item ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            {range === "Custom" ? (
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  From
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(event) => setFromDate(event.target.value)}
                    className="mt-1 w-full rounded-2xl border border-line bg-surface px-3 py-2.5 font-normal"
                  />
                </label>
                <label className="text-sm font-semibold">
                  To
                  <input
                    type="date"
                    value={toDate}
                    onChange={(event) => setToDate(event.target.value)}
                    className="mt-1 w-full rounded-2xl border border-line bg-surface px-3 py-2.5 font-normal"
                  />
                </label>
                {fromDate && toDate && fromDate > toDate ? (
                  <p className="text-sm text-muted sm:col-span-2">
                    From date is after To date, so no days match.
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {(["Newest first", "Oldest first"] as SortOrder[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSort(item)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    sort === item ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <label className="block text-sm font-semibold">
              Search
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Task name"
                className="mt-1 w-full rounded-2xl border border-line bg-surface px-3 py-2.5 font-normal"
              />
            </label>
          </div>
        ) : null}
      </div>
  );

  return (
    <>
      <header className="mb-4 flex items-start gap-3">
        <AvatarMark avatarId={profile.avatarId} size="lg" />
        <div className="min-w-0 pt-1">
          <p className="text-sm font-semibold text-purple-600">Planner / Calendar</p>
          <h1 className="mt-0.5 font-serif text-2xl leading-[1.15] tracking-tight">
            Plan, Track & Look Back
          </h1>
          <p className="mt-1 text-sm text-muted">
            See what you did, stay consistent, and build a better routine.
          </p>
        </div>
      </header>

      <section className="surface-card mb-4 rounded-[1.6rem] p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">Weekly statistics</p>
            <p className="text-xs text-muted">Completed activities by category this week</p>
          </div>
          <p className="font-serif text-2xl text-green-700">
            {
              store.completions.filter((completion) => {
                const start = startOfWeek(today);
                return completion.completedOn >= start && completion.completedOn <= addDays(start, 6);
              }).length
            }
          </p>
        </div>
        <ul className="mt-3 grid grid-cols-7 gap-1">
          {AREAS.map((item) => {
            const start = startOfWeek(today);
            const end = addDays(start, 6);
            const count = store.completions.filter((completion) => {
              const task = store.tasks.find((entry) => entry.id === completion.taskId);
              return (
                task?.area === item &&
                completion.completedOn >= start &&
                completion.completedOn <= end
              );
            }).length;
            return (
              <li key={item} className="text-center">
                <AreaIcon area={item} size="sm" />
                <p className="mt-1 text-xs font-semibold">{count}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="segmented-tabs mb-4">
        {(
          [
            ["Month", "Calendar"],
            ["Week", "Planner"],
            ["Agenda", "History"],
          ] as const
        ).map(([item, label]) => (
          <button
            key={item}
            type="button"
            aria-pressed={view === item}
            onClick={() => chooseView(item)}
          >
            {label}
          </button>
        ))}
      </div>

      {view === "Agenda" ? filterPanel : null}

      {view === "Week" ? (
        <section className="surface-card rounded-3xl p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => shiftWeek(-1)}
              aria-label="Previous week"
              className="grid h-9 w-9 place-items-center rounded-full border border-line"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="text-center font-serif text-xl">{formatWeekRange(weekStart)}</h2>
            <button
              type="button"
              onClick={() => shiftWeek(1)}
              aria-label="Next week"
              className="grid h-9 w-9 place-items-center rounded-full border border-line"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
            {WEEKDAYS.map((day) => (
              <div key={day} className="py-1">
                {day}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1">
            {weekDays.map((day) => {
              const planned = plannedByDay.get(day) ?? [];
              const completed = completedByDay.get(day) ?? [];
              const isSelected = day === selected;
              const isToday = day === today;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelected(day)}
                  aria-label={formatLongDate(day)}
                  aria-pressed={isSelected}
                  className={`min-h-16 rounded-2xl px-1 py-2 text-sm ${
                    isSelected ? "bg-green-100 text-ink" : "bg-transparent text-ink"
                  }`}
                >
                  <span
                    className={`mx-auto grid h-8 w-8 place-items-center rounded-full ${
                      isSelected
                        ? "bg-green-700 text-white"
                        : isToday
                          ? "font-bold text-green-700"
                          : ""
                    }`}
                  >
                    {Number(day.slice(8))}
                  </span>
                  <DayDots planned={planned} completed={completed} />
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-muted">
            Coloured dots mark planned areas. Green marks a completion.
          </p>
        </section>
      ) : view === "Agenda" ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMonth(startOfMonth(addMonths(month, -1)))}
              aria-label="Previous month"
              className="grid h-9 w-9 place-items-center rounded-full border border-line"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <h2 className="font-serif text-xl">{formatMonthYear(month)}</h2>
            <button
              type="button"
              onClick={() => setMonth(startOfMonth(addMonths(month, 1)))}
              aria-label="Next month"
              className="grid h-9 w-9 place-items-center rounded-full border border-line"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <AgendaList
            days={days.filter((day) => isSameMonth(day, month))}
            today={today}
            sort={sort}
            plannedByDay={plannedByDay}
            completedByDay={completedByDay}
            completions={store.completions}
            onSelectDay={(day) => {
              setSelected(day);
              setView("Month");
            }}
            onEdit={startEdit}
            onComplete={completeTask}
            onUndo={undoTask}
          />
        </div>
      ) : (
      <section className="surface-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setMonth(startOfMonth(addMonths(month, -1)))}
            aria-label="Previous month"
            className="grid h-9 w-9 place-items-center rounded-full border border-line"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="font-serif text-xl">{formatMonthYear(month)}</h2>
          <button
            type="button"
            onClick={() => setMonth(startOfMonth(addMonths(month, 1)))}
            aria-label="Next month"
            className="grid h-9 w-9 place-items-center rounded-full border border-line"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-muted">
          {WEEKDAYS.map((day) => (
            <div key={day} className="py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="mt-1 grid grid-cols-7 gap-1">
          {days.map((day) => {
            const planned = plannedByDay.get(day) ?? [];
            const completed = completedByDay.get(day) ?? [];
            const inMonth = isSameMonth(day, month);
            const isSelected = day === selected;
            const isToday = day === today;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelected(day)}
                aria-label={formatLongDate(day)}
                aria-pressed={isSelected}
                className={`min-h-12 rounded-2xl px-1 py-1 text-sm ${
                  inMonth ? "text-ink" : "text-muted"
                }`}
              >
                <span
                  className={`mx-auto grid h-8 w-8 place-items-center rounded-full ${
                    isSelected
                      ? "bg-green-700 text-white"
                      : isToday
                        ? "font-bold text-green-700"
                        : ""
                  }`}
                >
                  {Number(day.slice(8))}
                </span>
                <DayDots planned={planned} completed={completed} />
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-xs text-muted">
          Coloured dots mark planned areas. Green marks a completion.
        </p>
      </section>
      )}

      {view === "Agenda" ? null : filterPanel}

      {view === "Month" || view === "Week" ? (
      <section className="mt-5 space-y-4">
        <div className="surface-card flex items-center gap-4 rounded-[1.6rem] p-4">
          <div className="grid h-[4.6rem] w-[4.2rem] place-items-center rounded-2xl bg-beige-50 text-center">
            <span className="text-[11px] font-semibold text-muted">{selectedParts.weekday}</span>
            <span className="font-serif text-3xl leading-none">{selectedParts.day}</span>
            <span className="text-[11px] font-semibold text-muted">{selectedParts.month}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold">{formatLongDate(selected)}</p>
              <ChevronRight className="h-4 w-4 text-muted" />
            </div>
            <p className="mt-1 text-sm text-muted">
              {selectedDoneCount} of {selectedDueCount} tasks completed
            </p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-beige-100">
              <div
                className="progress-fill h-full rounded-full bg-green-700"
                style={{ width: `${selectedPercent}%` }}
              />
            </div>
          </div>
        </div>

        <CalendarEvents key={selected} day={selected} />

        <div>
          <h3 className="text-sm font-semibold text-purple-600">Planned this day</h3>
          {selectedPlanned.length === 0 ? (
            <div className="mt-2">
              <EmptyState
                title="Nothing planned"
                body="No tasks were due on this date for the current filter."
                icon="calendar"
              />
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {selectedPlanned.map((task) => {
                const doneOnThisDay = Boolean(completionFor(store.completions, task.id, selected));
                const canCorrect = selected <= today;
                const mark = AREA_MARKS[task.area];
                return (
                  <li
                    key={`planned-${task.id}`}
                    className="surface-card flex items-start gap-3 rounded-[1.35rem] p-3"
                  >
                    <span
                      className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
                        doneOnThisDay
                          ? "border-green-700 bg-green-700 text-white"
                          : "border-line bg-background"
                      }`}
                    >
                      {doneOnThisDay ? "✓" : ""}
                    </span>
                    <div className="min-w-0 flex-1">
                    <p className="font-semibold">{task.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      Planned for this day
                      {doneOnThisDay ? " · Also completed this day" : ""}
                      {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                    </p>
                    <div className="mt-2 flex gap-3">
                      <button
                        type="button"
                        onClick={() => startEdit(task.id)}
                        aria-label={`Edit ${task.title}`}
                        className="text-sm font-semibold text-green-700"
                      >
                        Edit
                      </button>
                      {canCorrect ? (
                        <button
                          type="button"
                          onClick={() =>
                            doneOnThisDay
                              ? undoTask(task.id, selected)
                              : completeTask(task.id, selected)
                          }
                          className="text-sm font-semibold text-green-700"
                        >
                          {doneOnThisDay
                            ? selected === today
                              ? "Undo"
                              : "Remove completion"
                            : selected === today
                              ? "Complete"
                              : "Mark done"}
                        </button>
                      ) : null}
                    </div>
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
                      style={{ background: mark.soft, color: mark.solid }}
                    >
                      <AreaIcon area={task.area} size="xs" />
                      {task.area}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl">Completed on this Day</h3>
            <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-600">
              {selectedCompleted.length} completed
            </span>
          </div>
          {selectedCompleted.length === 0 ? (
            <div className="mt-2">
              <EmptyState
                title="No completions"
                body="Nothing was checked off on this date for the current filter."
                icon="calendar"
              />
            </div>
          ) : (
            <ul className="mt-2 space-y-2">
              {selectedCompleted.map((task) => {
                const canCorrect = selected <= today;
                const completion = completionFor(store.completions, task.id, selected);
                const mark = AREA_MARKS[task.area];
                return (
                  <li
                    key={`completed-${task.id}`}
                    className="surface-card flex items-start gap-3 rounded-[1.35rem] p-3"
                  >
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-green-700 text-white">
                      ✓
                    </span>
                    <div className="min-w-0 flex-1">
                    <p className="font-semibold">{task.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      Completed on this day
                      {isDueOn(task, selected) ? "" : " · Planned for another day"}
                      {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                      {completion && selected < today
                        ? ` · Recorded ${formatRecordedAt(completion.completedAt)}`
                        : ""}
                    </p>
                    {canCorrect ? (
                      <div className="mt-2 flex gap-3">
                        <button
                          type="button"
                          onClick={() => undoTask(task.id, selected)}
                          className="text-sm font-semibold text-green-700"
                        >
                          {selected === today ? "Undo" : "Remove completion"}
                        </button>
                      </div>
                    ) : null}
                    </div>
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
                      style={{ background: mark.soft, color: mark.solid }}
                    >
                      <AreaIcon area={task.area} size="xs" />
                      {task.area}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
      ) : null}

      <section className="surface-card mt-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Recurring overview</h2>
        <ul className="mt-3 grid grid-cols-3 gap-2 text-center">
          {(["daily", "weekly", "monthly"] as const).map((kind) => {
            const count = store.tasks.filter(
              (task) => isActiveTask(task) && task.recurrence.kind === kind,
            ).length;
            return (
              <li key={kind} className="rounded-2xl bg-beige-50 px-2 py-3">
                <p className="font-serif text-2xl text-green-700">{count}</p>
                <p className="text-xs font-semibold capitalize text-muted">{kind}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function AgendaList({
  days,
  today,
  sort,
  plannedByDay,
  completedByDay,
  completions,
  onSelectDay,
  onEdit,
  onComplete,
  onUndo,
}: {
  days: string[];
  today: string;
  sort: SortOrder;
  plannedByDay: Map<string, Task[]>;
  completedByDay: Map<string, Task[]>;
  completions: { taskId: string; completedOn: string; completedAt: string }[];
  onSelectDay: (day: string) => void;
  onEdit: (taskId: string) => void;
  onComplete: (taskId: string, date: string) => void;
  onUndo: (taskId: string, date: string) => void;
}) {
  const activeDays = days
    .filter((day) => {
      const planned = plannedByDay.get(day) ?? [];
      const completed = completedByDay.get(day) ?? [];
      return planned.length > 0 || completed.length > 0;
    })
    .slice()
    .sort((left, right) => compareByDirection(left, right, sort));

  if (activeDays.length === 0) {
    return (
      <EmptyState
        title="Nothing in this month"
        body="No planned tasks or completions match the current filters."
        icon="calendar"
      />
    );
  }

  return (
    <div className="space-y-5">
      {activeDays.map((day) => {
        const planned = sortTasksForDay(plannedByDay.get(day) ?? [], day, sort, completions);
        const completed = sortTasksForDay(
          completedByDay.get(day) ?? [],
          day,
          sort,
          completions,
        );
        return (
          <section key={day} className="space-y-2">
            <button
              type="button"
              onClick={() => onSelectDay(day)}
              className="font-serif text-2xl"
            >
              {formatLongDate(day)}
            </button>
            {planned.map((task) => {
              const doneOnThisDay = completions.some(
                (completion) => completion.taskId === task.id && completion.completedOn === day,
              );
              const canCorrect = day <= today;
              return (
                <article
                  key={`agenda-planned-${day}-${task.id}`}
                  className="surface-card rounded-3xl p-4"
                >
                  <p className="font-semibold">{task.title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {task.area} · Planned for this day
                    {doneOnThisDay ? " · Also completed this day" : ""}
                    {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                  </p>
                  <div className="mt-2 flex gap-3">
                    <button
                      type="button"
                      onClick={() => onEdit(task.id)}
                      aria-label={`Edit ${task.title}`}
                      className="text-sm font-semibold text-green-700"
                    >
                      Edit
                    </button>
                    {canCorrect ? (
                      <button
                        type="button"
                        onClick={() =>
                          doneOnThisDay ? onUndo(task.id, day) : onComplete(task.id, day)
                        }
                        className="text-sm font-semibold text-green-700"
                      >
                        {doneOnThisDay
                          ? day === today
                            ? "Undo"
                            : "Remove completion"
                          : day === today
                            ? "Complete"
                            : "Mark done"}
                      </button>
                    ) : null}
                  </div>
                </article>
              );
            })}
            {completed
              .filter((task) => !planned.some((item) => item.id === task.id))
              .map((task) => {
                const canCorrect = day <= today;
                const completion = completions.find(
                  (item) => item.taskId === task.id && item.completedOn === day,
                );
                return (
                  <article
                    key={`agenda-completed-${day}-${task.id}`}
                    className="surface-card rounded-3xl p-4"
                  >
                    <p className="font-semibold">{task.title}</p>
                    <p className="mt-1 text-sm text-muted">
                      {task.area} · Completed on this day
                      {formatTags(task) ? ` · ${formatTags(task)}` : ""}
                      {completion && day < today
                        ? ` · Recorded ${formatRecordedAt(completion.completedAt)}`
                        : ""}
                    </p>
                    {canCorrect ? (
                      <div className="mt-2">
                        <button
                          type="button"
                          onClick={() => onUndo(task.id, day)}
                          className="text-sm font-semibold text-green-700"
                        >
                          {day === today ? "Undo" : "Remove completion"}
                        </button>
                      </div>
                    ) : null}
                  </article>
                );
              })}
          </section>
        );
      })}
    </div>
  );
}
