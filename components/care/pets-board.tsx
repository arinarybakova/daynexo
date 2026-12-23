"use client";

import { FormEvent, useState } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeading } from "@/components/ui/page-heading";
import { useTasks } from "@/components/tasks/task-provider";
import {
  CARE_TEMPLATES,
  careDueState,
  lastCareLog,
  type CareKind,
} from "@/lib/care";
import { formatLongDate } from "@/lib/dates";

export function PetsBoard() {
  const {
    store,
    today,
    addPet,
    archivePet,
    addCareItem,
    completeCareItem,
    undoCareItem,
    archiveCareItem,
  } = useTasks();
  const pets = store.pets.filter((pet) => pet.status === "active");
  const careItems = store.careItems.filter((item) => item.status === "active");
  const [petName, setPetName] = useState("");
  const [petNotes, setPetNotes] = useState("");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<CareKind>("custom");
  const [petIds, setPetIds] = useState<string[]>([]);
  const [intervalDays, setIntervalDays] = useState("");
  const [nextDueOn, setNextDueOn] = useState(today);
  const [notes, setNotes] = useState("");
  const [nextDueDrafts, setNextDueDrafts] = useState<Record<string, string>>({});

  function onAddPet(event: FormEvent) {
    event.preventDefault();
    addPet({ name: petName, notes: petNotes });
    setPetName("");
    setPetNotes("");
  }

  function applyTemplate(templateKind: CareKind) {
    const template = CARE_TEMPLATES.find((item) => item.kind === templateKind);
    if (!template) {
      return;
    }
    setKind(template.kind);
    setTitle(template.title);
    setIntervalDays(template.intervalDays ? String(template.intervalDays) : "");
    if (template.medical) {
      setNextDueOn("");
    }
  }

  function onAddCare(event: FormEvent) {
    event.preventDefault();
    const parsedInterval = Number(intervalDays);
    addCareItem({
      title,
      kind,
      petIds,
      intervalDays: parsedInterval > 0 ? parsedInterval : null,
      nextDueOn,
      notes,
    });
    setTitle("");
    setKind("custom");
    setPetIds([]);
    setIntervalDays("");
    setNextDueOn(today);
    setNotes("");
  }

  return (
    <>
      <PageHeading
        eyebrow="Pets"
        title="Pet care"
        body="Add a pet if you want, then record care with your own next date or interval. Medical dates are never assumed."
      />

      <section className="surface-card mb-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Pets</h2>
        {pets.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No pet profiles yet. Care can still be saved without one.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {pets.map((pet) => (
              <li key={pet.id} className="flex items-start justify-between gap-3 rounded-2xl bg-beige-50 px-3 py-3">
                <div>
                  <p className="font-semibold">{pet.name}</p>
                  {pet.notes ? <p className="text-sm text-muted">{pet.notes}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={() => archivePet(pet.id)}
                  className="text-sm font-semibold text-muted"
                >
                  Archive
                </button>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={onAddPet} className="mt-4 space-y-2">
          <label className="block text-sm font-semibold">
            Pet name
            <input
              value={petName}
              onChange={(event) => setPetName(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold">
            Notes
            <input
              value={petNotes}
              onChange={(event) => setPetNotes(event.target.value)}
              placeholder="Optional"
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <button
            type="submit"
            disabled={!petName.trim()}
            className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Save pet
          </button>
        </form>
      </section>

      <section className="surface-card mb-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Care</h2>
        {careItems.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title="No care items yet"
              body="Choose a template or write your own. Last done and next due appear after you save a real item."
              icon="leaf"
            />
          </div>
        ) : (
          <ul className="mt-3 space-y-3">
            {careItems.map((item) => {
              const last = lastCareLog(store.careLogs, item.id);
              const due = careDueState(item, today);
              const names = item.petIds
                .map((id) => store.pets.find((pet) => pet.id === id)?.name)
                .filter(Boolean)
                .join(", ");
              const needsNextDate = !item.intervalDays;
              return (
                <li key={item.id} className="rounded-2xl bg-beige-50 px-3 py-3">
                  <p className="font-semibold">{item.title}</p>
                  <p className="mt-1 text-sm text-muted">
                    {names || "No pet tagged"}
                    {item.intervalDays ? ` · every ${item.intervalDays} days` : " · next date set by you"}
                    {` · next due ${formatLongDate(item.nextDueOn)}`}
                    {due === "overdue" ? " · Overdue" : due === "today" ? " · Due today" : ""}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    {last ? `Last done ${formatLongDate(last.completedOn)}` : "Not completed yet"}
                  </p>
                  {needsNextDate ? (
                    <label className="mt-2 block text-sm font-semibold">
                      Next due after this completion
                      <input
                        type="date"
                        value={nextDueDrafts[item.id] ?? ""}
                        onChange={(event) =>
                          setNextDueDrafts((current) => ({
                            ...current,
                            [item.id]: event.target.value,
                          }))
                        }
                        className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
                      />
                    </label>
                  ) : null}
                  <div className="mt-2 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => completeCareItem(item.id, nextDueDrafts[item.id])}
                      disabled={needsNextDate && !nextDueDrafts[item.id]}
                      className="text-sm font-semibold text-green-700 disabled:opacity-50"
                    >
                      Mark done
                    </button>
                    {last ? (
                      <button
                        type="button"
                        onClick={() => undoCareItem(item.id)}
                        className="text-sm font-semibold text-muted"
                      >
                        Undo last
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => archiveCareItem(item.id)}
                      className="text-sm font-semibold text-muted"
                    >
                      Archive
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="surface-card rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Add care</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {CARE_TEMPLATES.map((template) => (
            <button
              key={template.kind}
              type="button"
              onClick={() => applyTemplate(template.kind)}
              className={`rounded-full px-3 py-1.5 text-sm ${
                kind === template.kind ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
              }`}
            >
              {template.title}
            </button>
          ))}
        </div>
        <form onSubmit={onAddCare} className="mt-4 space-y-3">
          <label className="block text-sm font-semibold">
            Care item
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          {pets.length > 0 ? (
            <fieldset>
              <legend className="text-sm font-semibold">Pets</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {pets.map((pet) => {
                  const selected = petIds.includes(pet.id);
                  return (
                    <button
                      key={pet.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setPetIds((current) =>
                          selected ? current.filter((id) => id !== pet.id) : [...current, pet.id],
                        )
                      }
                      className={`rounded-full px-3 py-1.5 text-sm ${
                        selected ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
                      }`}
                    >
                      {pet.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ) : null}
          <label className="block text-sm font-semibold">
            Next due
            <input
              type="date"
              value={nextDueOn}
              onChange={(event) => setNextDueOn(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold">
            Repeat every how many days?
            <input
              type="number"
              min={1}
              value={intervalDays}
              onChange={(event) => setIntervalDays(event.target.value)}
              placeholder="Leave blank for a one-time or vet-set date"
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <p className="text-sm text-muted">
            Vaccination, parasite prevention, and vet visits stay on the date or interval you enter.
          </p>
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
            disabled={!title.trim() || !nextDueOn}
            className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Save care item
          </button>
        </form>
      </section>
    </>
  );
}
