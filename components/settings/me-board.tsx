"use client";

import { useState } from "react";
import { Target, Trophy, UserRound } from "lucide-react";
import { BackupExport } from "@/components/settings/backup-export";
import { CalendarConnect } from "@/components/settings/calendar-connect";
import { HabitsAndGoals } from "@/components/settings/habits-and-goals";
import { InactiveTasks } from "@/components/settings/inactive-tasks";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { useProfile } from "@/components/profile/profile-provider";
import { useTasks } from "@/components/tasks/task-provider";
import { AreaIcon } from "@/components/ui/area-icon";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { EmptyState } from "@/components/ui/empty-state";
import { formatShortDate } from "@/lib/dates";
import { BADGES, goalProgress } from "@/lib/habits";
import { currentStreak } from "@/lib/progress";

const TABS = [
  { id: "Goals", icon: Target },
  { id: "Achievements", icon: Trophy },
  { id: "Profile", icon: UserRound },
] as const;

type MeTab = (typeof TABS)[number]["id"];

export function MeBoard() {
  const { profile } = useProfile();
  const { store, today } = useTasks();
  const [tab, setTab] = useState<MeTab>("Goals");
  const visibleGoals = store.goals.filter(
    (goal) => goal.status === "active" || goal.status === "completed",
  );
  const unlockedIds = new Set(store.badges.map((badge) => badge.id));
  const streak = currentStreak(store, today);

  return (
    <>
      <header className="mb-5 flex items-start gap-3">
        <AvatarMark avatarId={profile.avatarId} size="lg" />
        <div className="min-w-0 pt-1">
          <p className="inline-flex rounded-full bg-purple-100 px-2.5 py-1 text-xs font-semibold text-purple-600">
            My Profile
          </p>
          <h1 className="mt-2 font-serif text-[2rem] leading-tight tracking-tight">
            {profile.displayName || "Your profile"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Your life, organised on this device.
          </p>
        </div>
      </header>

      <ul className="mb-4 grid grid-cols-3 gap-2">
        <li className="surface-card rounded-[1.35rem] p-3 text-center">
          <p className="font-serif text-2xl text-green-700">{visibleGoals.length}</p>
          <p className="text-[11px] font-semibold text-muted">Goals</p>
        </li>
        <li className="surface-card rounded-[1.35rem] p-3 text-center">
          <p className="font-serif text-2xl text-green-700">{store.badges.length}</p>
          <p className="text-[11px] font-semibold text-muted">Achievements</p>
        </li>
        <li className="surface-card rounded-[1.35rem] p-3 text-center">
          <p className="font-serif text-2xl text-green-700">{streak}</p>
          <p className="text-[11px] font-semibold text-muted">Day streak</p>
        </li>
      </ul>

      <div className="segmented-tabs mb-4">
        {TABS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className="inline-flex items-center justify-center gap-1.5"
            >
              <Icon className="h-3.5 w-3.5" />
              {item.id}
            </button>
          );
        })}
      </div>

      {tab === "Goals" ? (
        <div className="space-y-4">
          <section className="surface-card rounded-[1.6rem] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif text-xl">My Goals</h2>
              <p className="text-sm text-muted">{visibleGoals.length} saved</p>
            </div>
            {visibleGoals.length === 0 ? (
              <p className="text-sm text-muted">
                No goals yet. Add a goal from the + button. Progress stays at the values you record.
              </p>
            ) : (
              <ul className="space-y-3">
                {visibleGoals.map((goal) => (
                  <li key={goal.id} className="rounded-2xl bg-beige-50 px-3 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <AreaIcon area={goal.area} size="sm" />
                        <div>
                          <p className="font-semibold">{goal.title}</p>
                          <p className="text-sm text-muted">
                            {goal.area} · {goal.current} / {goal.target} {goal.unit}
                            {goal.status === "completed" ? " · Reached" : ""}
                          </p>
                        </div>
                      </div>
                      <p className="font-serif text-xl text-green-700">{goalProgress(goal)}%</p>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-beige-100">
                      <div
                        className="progress-fill h-full rounded-full bg-green-700"
                        style={{ width: `${goalProgress(goal)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <HabitsAndGoals />
        </div>
      ) : null}

      {tab === "Achievements" ? (
        <section className="surface-card rounded-[1.6rem] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-serif text-xl">My Achievements</h2>
            <p className="text-sm text-muted">
              {store.badges.length} of {BADGES.length}
            </p>
          </div>
          <ul className="grid grid-cols-3 gap-2">
            {BADGES.map((badge) => {
              const unlocked = unlockedIds.has(badge.id);
              const record = store.badges.find((item) => item.id === badge.id);
              return (
                <li
                  key={badge.id}
                  className={`rounded-2xl px-2 py-3 text-center ${
                    unlocked ? "bg-beige-50" : "bg-beige-100/70 opacity-70"
                  }`}
                >
                  <span
                    className={`mx-auto mb-2 grid h-16 w-16 place-items-center rounded-full text-2xl ${
                      unlocked ? "bg-green-100 text-green-700" : "bg-surface text-muted"
                    }`}
                  >
                    {unlocked ? "★" : "☆"}
                  </span>
                  <p className="text-xs font-semibold leading-4">{badge.name}</p>
                  <p className="mt-1 text-[10px] text-muted">
                    {record ? `Unlocked ${formatShortDate(record.unlockedOn)}` : "Locked"}
                  </p>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {tab === "Profile" ? (
        <div className="space-y-4">
          <ProfileSettings />
          <CalendarConnect />
          <BackupExport />
          <InactiveTasks />
          <EmptyState
            title="Later connections"
            body="Steps, calories, and MCP connections stay planned later. Notification permissions and cloud sync will be added when those features exist."
            icon="spark"
          />
        </div>
      ) : null}
    </>
  );
}
