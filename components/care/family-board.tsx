"use client";

import { FormEvent, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import { nextFamilyOccurrence } from "@/lib/care";
import { formatLongDate } from "@/lib/dates";

export function FamilyBoard() {
  const { store, today, addFamilyDate, removeFamilyDate } = useTasks();
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(today);
  const [repeatYearly, setRepeatYearly] = useState(true);
  const [notes, setNotes] = useState("");
  const dates = store.familyDates
    .slice()
    .sort((left, right) =>
      nextFamilyOccurrence(left, today).localeCompare(nextFamilyOccurrence(right, today)),
    );

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    addFamilyDate({ title, date, repeatYearly, notes });
    setTitle("");
    setDate(today);
    setRepeatYearly(true);
    setNotes("");
  }

  return (
    <>
      <PageHeading
        eyebrow="Family"
        title="Family dates"
        body="Save routines and important dates you want to remember. Nothing here is filled in for you."
      />

      {dates.length === 0 ? (
        <EmptyState
          title="No family dates yet"
          body="Add a birthday, appointment, or routine. Yearly dates come back on the same month and day."
          icon="calendar"
        />
      ) : (
        <ul className="space-y-2">
          {dates.map((item) => (
            <li key={item.id} className="surface-card rounded-[1.35rem] p-4">
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-muted">
                {formatLongDate(nextFamilyOccurrence(item, today))}
                {item.repeatYearly ? " · Every year" : ""}
                {item.notes ? ` · ${item.notes}` : ""}
              </p>
              <button
                type="button"
                onClick={() => removeFamilyDate(item.id)}
                className="mt-2 text-sm font-semibold text-muted"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={onSubmit} className="surface-card mt-4 space-y-3 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Add a family date</h2>
        <label className="block text-sm font-semibold">
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold">
          Date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={repeatYearly}
            onChange={(event) => setRepeatYearly(event.target.checked)}
          />
          Repeats every year
        </label>
        <label className="block text-sm font-semibold">
          Notes
          <input
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
        <button
          type="submit"
          disabled={!title.trim() || !date}
          className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save family date
        </button>
      </form>
    </>
  );
}
