"use client";

import { useEffect } from "react";
import { BADGES } from "@/lib/habits";
import { useTasks } from "@/components/tasks/task-provider";

export function BadgeToast() {
  const { newBadgeId, clearNewBadge } = useTasks();
  const badge = BADGES.find((item) => item.id === newBadgeId);

  useEffect(() => {
    if (!newBadgeId) {
      return;
    }

    const timer = window.setTimeout(() => clearNewBadge(), 5000);
    return () => window.clearTimeout(timer);
  }, [newBadgeId, clearNewBadge]);

  if (!badge) {
    return null;
  }

  return (
    <div
      role="status"
      className="badge-pop fixed inset-x-4 bottom-24 z-40 mx-auto max-w-md rounded-3xl border border-line bg-surface p-4 shadow-lift md:bottom-8"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-purple-600">
        Badge unlocked
      </p>
      <p className="mt-1 font-serif text-2xl">{badge.name}</p>
      <p className="mt-1 text-sm text-muted">{badge.description}</p>
      <button
        type="button"
        onClick={clearNewBadge}
        className="mt-3 text-sm font-semibold text-green-700"
      >
        Dismiss
      </button>
    </div>
  );
}
