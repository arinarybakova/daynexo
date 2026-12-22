import type { ReactNode } from "react";
import { AddTaskButton } from "@/components/layout/add-task-button";
import { BottomNav, SideNav } from "@/components/layout/nav-links";
import { ShellAvatar } from "@/components/layout/shell-avatar";
import { BadgeToast } from "@/components/achievements/badge-toast";
import { AddTaskSheet } from "@/components/tasks/add-task-sheet";
import { BrandMark } from "@/components/ui/brand-mark";
import { LeafWash } from "@/components/ui/leaf-wash";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-dvh text-ink">
      <LeafWash />
      <div className="relative mx-auto flex min-h-dvh w-full max-w-6xl">
        <aside className="hidden w-64 shrink-0 border-r border-line/70 bg-surface/60 px-4 py-6 backdrop-blur-md md:block">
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
          <header className="sticky top-0 z-10 flex items-center justify-center bg-background/75 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md md:justify-between md:border-b md:border-line/70 md:px-8">
            <div className="flex items-center gap-2">
              <BrandMark size="sm" />
              <p className="font-serif text-[1.7rem] tracking-tight">Daynexo</p>
            </div>
            <div className="absolute right-4 hidden items-center gap-3 md:static md:flex">
              <AddTaskButton />
              <ShellAvatar />
            </div>
          </header>

          <main className="page-enter flex-1 px-4 py-3 pb-36 md:px-8 md:py-4 md:pb-8">{children}</main>
        </div>
      </div>
      <BottomNav />
      <AddTaskSheet />
      <BadgeToast />
    </div>
  );
}
