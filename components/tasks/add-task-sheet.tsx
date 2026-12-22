"use client";

import { FormEvent, useState, type ReactNode } from "react";
import { AreaIcon } from "@/components/ui/area-icon";
import { useTasks } from "@/components/tasks/task-provider";
import {
  AREAS,
  defaultRecurrence,
  parseTags,
  taskStatus,
  taskTags,
  type AreaName,
  type HabitKind,
  type Recurrence,
  type RecurrenceKind,
  type Task,
} from "@/lib/tasks";

const RECURRENCE_OPTIONS: { kind: RecurrenceKind; label: string }[] = [
  { kind: "once", label: "Once" },
  { kind: "daily", label: "Daily" },
  { kind: "weekly", label: "Weekly" },
  { kind: "monthly", label: "Monthly" },
  { kind: "custom", label: "Custom" },
];

function recurrenceFromForm(
  kind: RecurrenceKind,
  intervalDays: number,
  today: Date,
  current?: Recurrence,
): Recurrence {
  if (current && current.kind === kind) {
    if (kind === "custom") {
      return { ...current, intervalDays: Math.max(1, intervalDays) };
    }
    return current;
  }

  const recurrence = defaultRecurrence(kind, today);
  if (kind === "custom") {
    recurrence.intervalDays = Math.max(1, intervalDays);
  }
  return recurrence;
}

function AreaPicker({
  area,
  onChange,
}: {
  area: AreaName;
  onChange: (area: AreaName) => void;
}) {
  return (
    <fieldset className="mt-3">
      <legend className="text-sm font-semibold">Area</legend>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {AREAS.map((item) => {
          const selected = area === item;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(item)}
              className={`flex items-center gap-2 rounded-2xl border px-2.5 py-2 text-left text-sm font-semibold ${
                selected
                  ? "border-green-700 bg-green-100 text-ink"
                  : "border-line bg-background text-muted"
              }`}
            >
              <AreaIcon area={item} size="sm" />
              {item}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function GoalPicker({
  goalId,
  onChange,
}: {
  goalId: string;
  onChange: (goalId: string) => void;
}) {
  const { goals } = useTasks();
  const activeGoals = goals.filter((goal) => goal.status === "active");

  if (activeGoals.length === 0) {
    return (
      <p className="mt-3 text-sm text-muted">Create a goal first if you want to link this item.</p>
    );
  }

  return (
    <label className="mt-3 block text-sm font-semibold">
      Linked goal
      <select
        value={goalId}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
      >
        <option value="">None</option>
        {activeGoals.map((goal) => (
          <option key={goal.id} value={goal.id}>
            {goal.title}
          </option>
        ))}
      </select>
    </label>
  );
}

function SheetShell({
  title,
  body,
  closeLabel,
  onClose,
  children,
}: {
  title: string;
  body: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/30 p-3 md:items-center">
      <button type="button" aria-label={closeLabel} className="absolute inset-0" onClick={onClose} />
      <div className="surface-card relative z-10 max-h-[min(92dvh,42rem)] w-full max-w-md overflow-y-auto rounded-3xl p-5">
        <h2 className="font-serif text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-muted">{body}</p>
        {children}
      </div>
    </div>
  );
}

function TaskForm({ task, embedded = false }: { task: Task | null; embedded?: boolean }) {
  const { addTask, updateTask, pauseTask, archiveTask, setAddOpen, stopEdit } = useTasks();
  const [title, setTitle] = useState(task?.title ?? "");
  const [area, setArea] = useState<AreaName>(task?.area ?? "Health");
  const [kind, setKind] = useState<RecurrenceKind>(task?.recurrence.kind ?? "once");
  const [intervalDays, setIntervalDays] = useState(task?.recurrence.intervalDays ?? 2);
  const [tags, setTags] = useState(task ? taskTags(task).join(", ") : "");
  const [goalId, setGoalId] = useState(task?.goalId ?? "");
  const editing = Boolean(task);

  function close() {
    if (editing) {
      stopEdit();
      return;
    }
    setAddOpen(false);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const recurrence = recurrenceFromForm(kind, intervalDays, new Date(), task?.recurrence);
    const nextTags = parseTags(tags);
    const linkedGoal = goalId || undefined;
    if (task) {
      updateTask(task.id, { title, area, recurrence, tags: nextTags, goalId: linkedGoal });
    } else {
      addTask({ title, area, recurrence, tags: nextTags, goalId: linkedGoal });
    }
    setTitle("");
    setKind("once");
    setIntervalDays(2);
    setTags("");
    setGoalId("");
  }

  const form = (
      <form onSubmit={onSubmit}>
        <label className="mt-4 block text-sm font-semibold">
          Title
          <input
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            placeholder="What needs doing?"
          />
        </label>

        <AreaPicker area={area} onChange={setArea} />

        <label className="mt-3 block text-sm font-semibold">
          Tags
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            placeholder="Optional, separated by commas"
          />
        </label>

        <GoalPicker goalId={goalId} onChange={setGoalId} />

        <fieldset className="mt-3">
          <legend className="text-sm font-semibold">Repeats</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {RECURRENCE_OPTIONS.map((option) => (
              <button
                key={option.kind}
                type="button"
                onClick={() => setKind(option.kind)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  kind === option.kind ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        {kind === "custom" ? (
          <label className="mt-3 block text-sm font-semibold">
            Every how many days?
            <input
              type="number"
              min={1}
              value={intervalDays}
              onChange={(event) => setIntervalDays(Number(event.target.value))}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
        ) : null}

        <div className="mt-5 flex gap-2">
          <button
            type="button"
            onClick={close}
            className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!title.trim()}
            className="flex-1 rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {editing ? "Save changes" : "Save task"}
          </button>
        </div>

        {task && taskStatus(task) === "active" ? (
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => pauseTask(task.id)}
              className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold"
            >
              Pause
            </button>
            <button
              type="button"
              onClick={() => archiveTask(task.id)}
              className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold"
            >
              Archive
            </button>
          </div>
        ) : null}
      </form>
  );

  if (embedded) {
    return form;
  }

  return (
    <SheetShell
      title={editing ? "Edit task" : "Add a task"}
      body={
        editing
          ? "Title, area, and repeat can change. Past completions stay as they were."
          : "Title and area are enough to start. Tags and a linked goal are optional."
      }
      closeLabel={editing ? "Close edit task" : "Close add task"}
      onClose={close}
    >
      {form}
    </SheetShell>
  );
}

function HabitForm() {
  const { addHabit, setAddOpen } = useTasks();
  const [title, setTitle] = useState("");
  const [area, setArea] = useState<AreaName>("Health");
  const [kind, setKind] = useState<HabitKind>("binary");
  const [unit, setUnit] = useState("");
  const [target, setTarget] = useState(20);
  const [goalId, setGoalId] = useState("");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    addHabit({
      title,
      area,
      kind,
      unit: kind === "numeric" ? unit : "",
      target: kind === "numeric" ? target : 1,
      goalId: goalId || undefined,
    });
  }

  return (
    <form onSubmit={onSubmit}>
      <label className="mt-4 block text-sm font-semibold">
        Habit
        <input
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          placeholder="What do you want to practise?"
        />
      </label>
      <AreaPicker area={area} onChange={setArea} />
      <fieldset className="mt-3">
        <legend className="text-sm font-semibold">Check-in</legend>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setKind("binary")}
            className={`rounded-full px-3 py-1.5 text-sm ${
              kind === "binary" ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
            }`}
          >
            Yes / no
          </button>
          <button
            type="button"
            onClick={() => setKind("numeric")}
            className={`rounded-full px-3 py-1.5 text-sm ${
              kind === "numeric" ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
            }`}
          >
            Number
          </button>
        </div>
      </fieldset>
      {kind === "numeric" ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="block text-sm font-semibold">
            Daily target
            <input
              type="number"
              min={1}
              value={target}
              onChange={(event) => setTarget(Number(event.target.value))}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold">
            Unit
            <input
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="pages, minutes"
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
        </div>
      ) : null}
      <GoalPicker goalId={goalId} onChange={setGoalId} />
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => setAddOpen(false)}
          className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!title.trim()}
          className="flex-1 rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save habit
        </button>
      </div>
    </form>
  );
}

function GoalForm() {
  const { addGoal, setAddOpen } = useTasks();
  const [title, setTitle] = useState("");
  const [area, setArea] = useState<AreaName>("Health");
  const [target, setTarget] = useState(10);
  const [unit, setUnit] = useState("times");

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    addGoal({ title, area, target, unit });
  }

  return (
    <form onSubmit={onSubmit}>
      <label className="mt-4 block text-sm font-semibold">
        Goal
        <input
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          placeholder="What outcome are you working toward?"
        />
      </label>
      <AreaPicker area={area} onChange={setArea} />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <label className="block text-sm font-semibold">
          Target
          <input
            type="number"
            min={1}
            value={target}
            onChange={(event) => setTarget(Number(event.target.value))}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold">
          Unit
          <input
            value={unit}
            onChange={(event) => setUnit(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
      </div>
      <div className="mt-5 flex gap-2">
        <button
          type="button"
          onClick={() => setAddOpen(false)}
          className="flex-1 rounded-full border border-line px-4 py-2.5 text-sm font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!title.trim() || target <= 0}
          className="flex-1 rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save goal
        </button>
      </div>
    </form>
  );
}

export function AddTaskSheet() {
  const { addOpen, editingTask, setAddOpen } = useTasks();
  const [kind, setKind] = useState<"task" | "habit" | "goal">("task");
  const [sheetOpen, setSheetOpen] = useState(false);

  if (addOpen && !sheetOpen) {
    setSheetOpen(true);
    setKind("task");
  }
  if (!addOpen && sheetOpen) {
    setSheetOpen(false);
  }

  if (!addOpen && !editingTask) {
    return null;
  }

  if (editingTask) {
    return <TaskForm key={editingTask.id} task={editingTask} />;
  }

  return (
    <SheetShell
      title={kind === "task" ? "Add a task" : kind === "habit" ? "Add a habit" : "Add a goal"}
      body="Tasks, habits, and goals stay on this device. Nothing here is sample data."
      closeLabel="Close add item"
      onClose={() => {
        setKind("task");
        setAddOpen(false);
      }}
    >
      <AddKindTabs kind={kind} onChange={setKind} />
      {kind === "task" ? <TaskForm key="new-task" task={null} embedded /> : null}
      {kind === "habit" ? <HabitForm /> : null}
      {kind === "goal" ? <GoalForm /> : null}
    </SheetShell>
  );
}

function AddKindTabs({
  kind,
  onChange,
}: {
  kind: "task" | "habit" | "goal";
  onChange: (kind: "task" | "habit" | "goal") => void;
}) {
  return (
    <div className="mt-4 flex gap-2">
      {(["task", "habit", "goal"] as const).map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`rounded-full px-3 py-1.5 text-sm capitalize ${
            kind === item ? "bg-purple-600 text-white" : "bg-beige-100 text-ink"
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}
