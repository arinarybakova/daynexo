"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChartColumn,
  House,
  LayoutGrid,
  Plus,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { useTasks } from "@/components/tasks/task-provider";
import { NAV_ITEMS, SIDE_NAV_ITEMS } from "@/lib/navigation";

const NAV_ICONS: Record<string, LucideIcon> = {
  "/": House,
  "/planner": CalendarDays,
  "/progress": ChartColumn,
  "/areas": LayoutGrid,
  "/settings": UserRound,
};

function isActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SideNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {SIDE_NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = NAV_ICONS[item.href];

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`nav-link flex items-start gap-3 rounded-2xl px-3 py-2.5 transition-colors ${
              active
                ? "bg-green-100 text-ink"
                : "text-muted hover:bg-beige-100/80 hover:text-ink"
            }`}
          >
            <span
              className={`nav-icon mt-0.5 flex h-8 w-8 items-center justify-center rounded-xl ${
                active ? "bg-surface text-green-700" : "bg-beige-100 text-muted"
              }`}
            >
              <Icon aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{item.label}</span>
              <span className="block text-xs">{item.description}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const { setAddOpen } = useTasks();

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line/60 bg-surface/95 px-3 pt-2 pb-[max(0.55rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(92,72,58,0.06)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5 items-end gap-1">
        {NAV_ITEMS.slice(0, 2).map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = NAV_ICONS[item.href];

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`nav-link flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center text-[11px] font-semibold ${
                  active ? "text-green-700" : "text-muted"
                }`}
              >
                <span
                  className={`nav-icon grid h-8 w-8 place-items-center rounded-xl ${
                    active ? "bg-green-100" : ""
                  }`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
        <li className="flex justify-center">
          <button
            type="button"
            aria-label="Add task, habit, or goal"
            onClick={() => setAddOpen(true)}
            className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-purple-600 text-white shadow-[0_10px_22px_rgba(155,123,199,0.4)]"
          >
            <Plus aria-hidden="true" className="h-7 w-7" strokeWidth={2.4} />
          </button>
        </li>
        {NAV_ITEMS.slice(2).map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = NAV_ICONS[item.href];

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`nav-link flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center text-[11px] font-semibold ${
                  active ? "text-green-700" : "text-muted"
                }`}
              >
                <span
                  className={`nav-icon grid h-8 w-8 place-items-center rounded-xl ${
                    active ? "bg-green-100" : ""
                  }`}
                >
                  <Icon aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
