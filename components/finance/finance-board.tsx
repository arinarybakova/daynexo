"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { AreaIcon } from "@/components/ui/area-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { useFinance } from "@/components/finance/finance-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { formatMoney, monthEntries, monthTotals, type FinanceKind } from "@/lib/finance";
import { formatLongDate, formatMonthYear, startOfMonth } from "@/lib/dates";
import { AREAS, isActiveTask, type AreaName } from "@/lib/tasks";

const TABS = ["Overview", "Labels", "Budgets", "Goals", "Reports"] as const;
type FinanceTab = (typeof TABS)[number];

export function FinanceBoard() {
  const { store, addEntry, removeEntry, setMonthlyBudget, setSavings } = useFinance();
  const { store: taskStore, today } = useTasks();
  const [tab, setTab] = useState<FinanceTab>("Overview");
  const month = startOfMonth(today).slice(0, 7);
  const totals = monthTotals(store, month);
  const entries = monthEntries(store, month);
  const expensesByArea = AREAS.map((area) => ({
    area,
    amount: entries
      .filter((entry) => entry.kind === "expense" && entry.area === area)
      .reduce((sum, entry) => sum + entry.amount, 0),
  })).filter((item) => item.amount > 0);
  const budgetUsed =
    store.monthlyBudget && store.monthlyBudget > 0
      ? Math.min(100, Math.round((totals.expenses / store.monthlyBudget) * 100))
      : 0;
  const savingsPercent =
    store.savingsTarget && store.savingsTarget > 0
      ? Math.min(100, Math.round((store.savingsCurrent / store.savingsTarget) * 100))
      : 0;
  const recurring = taskStore.tasks.filter(
    (task) => isActiveTask(task) && task.recurrence.kind !== "once",
  );

  const [kind, setKind] = useState<FinanceKind>("expense");
  const [amount, setAmount] = useState("");
  const [area, setArea] = useState<AreaName>("Finances");
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const [budgetDraft, setBudgetDraft] = useState(store.monthlyBudget ? String(store.monthlyBudget) : "");
  const [savingsTitle, setSavingsTitle] = useState(store.savingsTitle);
  const [savingsTarget, setSavingsTarget] = useState(
    store.savingsTarget ? String(store.savingsTarget) : "",
  );
  const [savingsCurrent, setSavingsCurrent] = useState(String(store.savingsCurrent || ""));

  const recent = entries.slice().sort((left, right) => right.date.localeCompare(left.date)).slice(0, 8);

  function onAdd(event: FormEvent) {
    event.preventDefault();
    addEntry({
      kind,
      amount: Number(amount),
      area,
      date,
      note,
    });
    setAmount("");
    setNote("");
  }

  return (
    <>
      <header className="mb-4">
        <p className="text-sm font-semibold text-purple-600">Finances</p>
        <h1 className="mt-0.5 font-serif text-[2rem] leading-tight tracking-tight">Labels / Overview</h1>
        <p className="mt-1 text-sm text-muted">
          Track spending from records you enter. Totals stay empty until you save a real amount.
        </p>
      </header>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={tab === item}
            onClick={() => setTab(item)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
              tab === item ? "bg-green-100 text-green-700" : "bg-beige-100 text-ink"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Overview" || tab === "Reports" ? (
        <div className="space-y-4">
          <section className="surface-card rounded-[1.6rem] p-4">
            <p className="text-sm font-semibold text-muted">Monthly Budget</p>
            <p className="mt-1 text-xs text-muted">{formatMonthYear(startOfMonth(today))}</p>
            {store.monthlyBudget ? (
              <>
                <p className="mt-2 font-serif text-3xl">
                  {formatMoney(totals.expenses)}{" "}
                  <span className="text-lg text-muted">/ {formatMoney(store.monthlyBudget)}</span>
                </p>
                <p className="mt-1 text-sm text-green-700">{budgetUsed}% used</p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-beige-100">
                  <div className="progress-fill h-full rounded-full bg-green-700" style={{ width: `${budgetUsed}%` }} />
                </div>
                <p className="mt-2 text-sm text-muted">
                  {formatMoney(Math.max(0, store.monthlyBudget - totals.expenses))} left this month
                </p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">No monthly budget saved yet.</p>
            )}
          </section>

          <section className="surface-card rounded-[1.6rem] p-4">
            <p className="text-sm font-semibold text-muted">Savings Goal</p>
            {store.savingsTarget ? (
              <>
                <p className="mt-2 font-semibold">{store.savingsTitle || "Savings"}</p>
                <p className="mt-1 font-serif text-2xl">
                  {formatMoney(store.savingsCurrent)} / {formatMoney(store.savingsTarget)}
                </p>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-beige-100">
                  <div
                    className="progress-fill h-full rounded-full bg-purple-600"
                    style={{ width: `${savingsPercent}%` }}
                  />
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">No savings goal saved yet.</p>
            )}
          </section>

          <section className="surface-card rounded-[1.6rem] p-4">
            <h2 className="font-serif text-xl">Spending by Category</h2>
            {expensesByArea.length === 0 ? (
              <div className="mt-3">
                <EmptyState
                  title="No spending recorded"
                  body="Add an expense to see category totals from your own records."
                  icon="chart"
                />
              </div>
            ) : (
              <ul className="mt-3 space-y-2">
                {expensesByArea.map((item) => (
                  <li key={item.area} className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2 font-semibold">
                      <AreaIcon area={item.area} size="sm" />
                      {item.area}
                    </span>
                    <span className="text-sm text-muted">{formatMoney(item.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-sm text-muted">
              This month: {formatMoney(totals.expenses)} spent · {formatMoney(totals.income)} income
            </p>
          </section>

          <section className="surface-card rounded-[1.6rem] p-4">
            <h2 className="font-serif text-xl">Recent Activities</h2>
            {recent.length === 0 ? (
              <p className="mt-2 text-sm text-muted">No finance records this month.</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {recent.map((entry) => (
                  <li key={entry.id} className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2">
                      <AreaIcon area={entry.area} size="sm" />
                      <div>
                        <p className="font-semibold">{entry.note || entry.area}</p>
                        <p className="text-xs text-muted">
                          {entry.area} · {formatLongDate(entry.date)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${entry.kind === "income" ? "text-green-700" : "text-ink"}`}>
                        {entry.kind === "income" ? "+" : "−"}
                        {formatMoney(entry.amount)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeEntry(entry.id)}
                        className="text-xs font-semibold text-muted"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      ) : null}

      {tab === "Labels" ? (
        <section className="surface-card rounded-[1.6rem] p-4">
          <h2 className="font-serif text-xl">Expense Labels</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2">
            {AREAS.map((item) => (
              <li key={item} className="flex items-center gap-2 rounded-2xl bg-beige-50 px-3 py-2">
                <AreaIcon area={item} size="sm" />
                <span className="text-sm font-semibold">{item}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {tab === "Budgets" ? (
        <form
          className="surface-card space-y-3 rounded-[1.6rem] p-4"
          onSubmit={(event) => {
            event.preventDefault();
            const value = Number(budgetDraft);
            setMonthlyBudget(value > 0 ? value : null);
          }}
        >
          <h2 className="font-serif text-xl">Monthly budget</h2>
          <label className="block text-sm font-semibold">
            Amount in EUR
            <input
              type="number"
              min="0"
              step="0.01"
              value={budgetDraft}
              onChange={(event) => setBudgetDraft(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <button type="submit" className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">
            Save budget
          </button>
        </form>
      ) : null}

      {tab === "Goals" ? (
        <form
          className="surface-card space-y-3 rounded-[1.6rem] p-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSavings({
              title: savingsTitle,
              target: Number(savingsTarget) || null,
              current: Number(savingsCurrent) || 0,
            });
          }}
        >
          <h2 className="font-serif text-xl">Savings goal</h2>
          <label className="block text-sm font-semibold">
            Name
            <input
              value={savingsTitle}
              onChange={(event) => setSavingsTitle(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold">
            Target EUR
            <input
              type="number"
              min="0"
              step="0.01"
              value={savingsTarget}
              onChange={(event) => setSavingsTarget(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <label className="block text-sm font-semibold">
            Saved so far EUR
            <input
              type="number"
              min="0"
              step="0.01"
              value={savingsCurrent}
              onChange={(event) => setSavingsCurrent(event.target.value)}
              className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
            />
          </label>
          <button type="submit" className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white">
            Save savings goal
          </button>
        </form>
      ) : null}

      <form onSubmit={onAdd} className="surface-card mt-4 space-y-3 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Add a record</h2>
        <div className="flex gap-2">
          {(["expense", "income"] as FinanceKind[]).map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={kind === item}
              onClick={() => setKind(item)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                kind === item ? "bg-green-700 text-white" : "bg-beige-100 text-ink"
              }`}
            >
              {item === "expense" ? "Expense" : "Income"}
            </button>
          ))}
        </div>
        <label className="block text-sm font-semibold">
          Amount EUR
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold">
          Label
          <select
            value={area}
            onChange={(event) => setArea(event.target.value as AreaName)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          >
            {AREAS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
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
        <label className="block text-sm font-semibold">
          Note
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="mt-1 w-full rounded-2xl border border-line bg-background px-3 py-2.5 font-normal"
          />
        </label>
        <button
          type="submit"
          disabled={!(Number(amount) > 0)}
          className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          Save record
        </button>
      </form>

      <section className="surface-card mt-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Google Calendar</h2>
        <p className="mt-2 text-sm text-muted">
          Connect Calendar from Me. Daynexo shows only real events after a connection.
        </p>
        <Link href="/settings" className="mt-3 inline-flex text-sm font-semibold text-green-700">
          Open Calendar settings
        </Link>
      </section>

      <section className="surface-card mt-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Recurring tasks</h2>
        {recurring.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No repeating tasks saved yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {recurring.slice(0, 6).map((task) => (
              <li key={task.id} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 font-semibold">
                  <AreaIcon area={task.area} size="sm" />
                  {task.title}
                </span>
                <span className="text-xs text-muted">{task.recurrence.kind}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
