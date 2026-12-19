import type { ReactNode } from "react";
import { BottomNav, SideNav } from "@/components/layout/nav-links";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl">
        <aside className="hidden w-60 shrink-0 border-r border-line bg-beige-100/70 px-4 py-6 md:block">
          <p className="font-serif text-2xl tracking-tight">My Life</p>
          <p className="mt-1 text-sm text-muted">A calm place for real life</p>
          <div className="mt-6">
            <SideNav />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-background/90 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur md:px-8">
            <div>
              <p className="font-serif text-xl md:hidden">My Life</p>
              <p className="hidden text-sm text-muted md:block">
                Phase 1 shell · local only
              </p>
            </div>
            <button
              type="button"
              disabled
              className="rounded-full bg-green-700 px-4 py-2 text-sm font-semibold text-white opacity-60"
              title="Adding tasks comes in the next step"
            >
              + Add
            </button>
          </header>

          <main className="flex-1 px-4 py-5 pb-28 md:px-8 md:pb-8">{children}</main>
        </div>
      </div>
      <BottomNav />
    </div>
  );
}
