import type { AreaName } from "@/lib/tasks";
import { AREA_MARKS } from "@/lib/area-marks";

export function AreaIcon({ area, size = "md" }: { area: AreaName; size?: "sm" | "md" }) {
  const mark = AREA_MARKS[area];
  const box = size === "sm" ? "h-8 w-8" : "h-11 w-11";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-2xl ${box}`}
      style={{ background: mark.soft, color: mark.solid }}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
        {area === "Health" ? (
          <path d="M12 20s-7-4.4-7-9.2A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.8C19 15.6 12 20 12 20Z" strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
        {area === "Family" ? (
          <>
            <circle cx="9" cy="8" r="2.4" />
            <circle cx="16" cy="9" r="2" />
            <path d="M4.5 18c.5-2.5 2.4-4 4.5-4s4 1.5 4.5 4M13 18c.3-1.7 1.5-3 3-3 1.4 0 2.5 1 3 3" strokeLinecap="round" />
          </>
        ) : null}
        {area === "Pets" ? (
          <>
            <circle cx="8" cy="9" r="1.6" />
            <circle cx="16" cy="9" r="1.6" />
            <circle cx="6.5" cy="13" r="1.3" />
            <circle cx="17.5" cy="13" r="1.3" />
            <ellipse cx="12" cy="15.5" rx="3.2" ry="2.6" />
          </>
        ) : null}
        {area === "Career" ? (
          <path d="M5 7h14v13H5V7Zm3-3h8v3H8V4Z" strokeLinejoin="round" />
        ) : null}
        {area === "Business" ? (
          <path d="M12 4v3M12 17v3M5 12h3M16 12h3M7 7l2 2M15 15l2 2M17 7l-2 2M9 15l-2 2" strokeLinecap="round" />
        ) : null}
        {area === "Home" ? (
          <path d="m4 11 8-7 8 7v9H14v-5H10v5H4v-9Z" strokeLinejoin="round" />
        ) : null}
        {area === "Finances" ? (
          <>
            <circle cx="12" cy="12" r="8" />
            <path d="M12 7v10M9.5 9.5c.6-1 1.5-1.5 2.5-1.5 1.4 0 2.5.8 2.5 2s-1.1 2-2.5 2-2.5.8-2.5 2 1.1 2 2.5 2c1 0 1.9-.5 2.5-1.5" strokeLinecap="round" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
