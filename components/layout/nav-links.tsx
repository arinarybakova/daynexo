"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  ChartColumn,
  LayoutGrid,
  Settings,
  SunMedium,
  type LucideIcon,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/navigation";

const NAV_ICONS: Record<(typeof NAV_ITEMS)[number]["href"], LucideIcon> = {
  "/": SunMedium,
  "/planner": CalendarDays,
  "/progress": ChartColumn,
  "/areas": LayoutGrid,
  "/settings": Settings,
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
      {NAV_ITEMS.map((item) => {
        const active = isActive(pathname, item.href);
        const Icon = NAV_ICONS[item.href];

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`nav-link flex items-start gap-3 rounded-2xl px-3 py-2.5 transition-colors ${
              active
                ? "bg-green-100 text-ink shadow-[0_6px_16px_rgba(85,122,92,0.12)]"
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

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5 gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = NAV_ICONS[item.href];

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`nav-link flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-center text-[11px] font-semibold transition-colors ${
                  active ? "bg-green-100 text-ink" : "text-muted"
                }`}
              >
                <Icon
                  aria-hidden="true"
                  className={`nav-icon h-4 w-4 ${active ? "text-green-700" : ""}`}
                  strokeWidth={2}
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
