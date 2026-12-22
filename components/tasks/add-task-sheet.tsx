"use client";

import { FormEvent, useState } from "react";
import { AreaIcon } from "@/components/ui/area-icon";
import { useTasks } from "@/components/tasks/task-provider";
import {
  AREAS,
  defaultRecurrence,
  parseTags,
  taskStatus,
  taskTags,
  type AreaName,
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

function TaskForm({ task }: { task: Task | null }) {
  const { addTask, updateTask, pauseTask, archiveTask, setAddOpen, stopEdit } = useTasks();
  const [title, setTitle] = useState(task?.title ?? "");
  const [area, setArea] = useState<AreaName>(task?.area ?? "Health");
  const [kind, setKind] = useState<RecurrenceKind>(task?.recurrence.kind ?? "once");
  const [intervalDays, setIntervalDays] = useState(task?.recurrence.intervalDays ?? 2);
  const [tags, setTags] = useState(task ? taskTags(task).join(", ") : "");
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
    if (task) {
      updateTask(task.id, { title, area, recurrence, tags: nextTags });
    } else {
      addTask({ title, area, recurrence, tags: nextTags });
    }
    setTitle("");
    setKind("once");
    setIntervalDays(2);
    setTags("");
  }

  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-ink/30 p-3 md:items-center">
      <button
        type="button"
        aria-label={editing ? "Close edit task" : "Close add task"}
        className="absolute inset-0"
        onClick={close}
      />
      <form
        onSubmit={onSubmit}
        className="surface-card relative z-10 max-h-[min(92dvh,42rem)] w-full max-w-md overflow-y-auto rounded-3xl p-5"
      >
        <h2 className="font-serif text-2xl">{editing ? "Edit task" : "Add a task"}</h2>
        <p className="mt-1 text-sm text-muted">
          {editing
            ? "Title, area, and repeat can change. Past completions stay as they were."
            : "Title and area are enough to start. Tags are optional."}
        </p>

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
                  onClick={() => setArea(item)}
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

        <label className="mt-3 block text-sm font-semibold">
          Tags
          <input
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            placeholder="Optional, separated by commas"
          />
        </label>

        <fieldset className="mt-3">
          <legend className="text-sm font-semibold">Repeats</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {RECURRENCE_OPTIONS.map((option) => (
              <button
                key={option.kind}
                type="button"
                onClick={() => setKind(option.kind)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  kind === option.kind
                    ? "bg-green-700 text-white"
                    : "bg-beige-100 text-ink"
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
    </div>
  );
}

export function AddTaskSheet() {
  const { addOpen, editingTask } = useTasks();

  if (!addOpen && !editingTask) {
    return null;
  }

  return <TaskForm key={editingTask?.id ?? "new"} task={editingTask} />;
}
