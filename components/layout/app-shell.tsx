import type { ReactNode } from "react";
import { AddTaskButton } from "@/components/layout/add-task-button";
import { BottomNav, SideNav } from "@/components/layout/nav-links";
import { ShellAvatar } from "@/components/layout/shell-avatar";
import { AddTaskSheet } from "@/components/tasks/add-task-sheet";
import { BrandMark } from "@/components/ui/brand-mark";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh text-ink">
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl">
        <aside className="hidden w-64 shrink-0 border-r border-line/80 bg-surface/55 px-4 py-6 backdrop-blur-md md:block">
          <div className="flex items-center gap-3">
            <BrandMark size="lg" />
            <div>
              <p className="font-serif text-3xl tracking-tight">Daynexo</p>
              <p className="mt-1 text-sm text-muted">A calm place for real life</p>
            </div>
          </div>
          <div className="mt-7">
            <SideNav />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line/80 bg-background/75 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md md:px-8">
            <div className="flex items-center gap-3">
              <div className="md:hidden">
                <BrandMark size="sm" />
              </div>
              <div>
                <p className="font-serif text-xl md:hidden">Daynexo</p>
                <p className="hidden text-sm text-muted md:block">Local only</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ShellAvatar />
              <AddTaskButton />
            </div>
          </header>

          <main className="page-enter flex-1 px-4 py-5 pb-28 md:px-8 md:pb-8">{children}</main>
        </div>
      </div>
      <BottomNav />
      <AddTaskSheet />
    </div>
  );
}
