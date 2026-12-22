import type { AreaName } from "@/lib/tasks";
import { AREA_MARKS } from "@/lib/area-marks";

export function AreaIcon({ area, size = "md" }: { area: AreaName; size?: "sm" | "md" | "lg" }) {
  const mark = AREA_MARKS[area];
  const box = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-14 w-14" : "h-11 w-11";
  const glyph = size === "sm" ? "h-5 w-5" : size === "lg" ? "h-8 w-8" : "h-6 w-6";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-2xl ${box}`}
      style={{ background: mark.soft, color: mark.solid }}
    >
      <svg viewBox="0 0 32 32" className={glyph} fill="none">
        {area === "Health" ? (
          <>
            <path
              d="M16 26s-9.5-5.8-9.5-12.2A5.2 5.2 0 0 1 16 9.4a5.2 5.2 0 0 1 9.5 4.4C25.5 20.2 16 26 16 26Z"
              fill="currentColor"
              opacity="0.9"
            />
            <path d="M11 20.5c2.2 1.2 3.4 2.8 5 5.3" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : null}
        {area === "Family" ? (
          <>
            <circle cx="12" cy="11" r="3.2" fill="currentColor" />
            <circle cx="21" cy="12.2" r="2.6" fill="currentColor" opacity="0.8" />
            <path d="M5.5 24c.8-4 3.4-6.2 6.5-6.2s5.7 2.2 6.5 6.2" fill="currentColor" />
            <path d="M17.5 24c.5-2.8 2.2-4.4 4.2-4.4 1.8 0 3.3 1.3 4 4.4" fill="currentColor" opacity="0.8" />
          </>
        ) : null}
        {area === "Pets" ? (
          <>
            <ellipse cx="16" cy="20.5" rx="6.2" ry="5.2" fill="currentColor" />
            <circle cx="9.2" cy="13.2" r="2.3" fill="currentColor" />
            <circle cx="22.8" cy="13.2" r="2.3" fill="currentColor" />
            <circle cx="11.4" cy="8.8" r="2" fill="currentColor" />
            <circle cx="20.6" cy="8.8" r="2" fill="currentColor" />
          </>
        ) : null}
        {area === "Career" ? (
          <>
            <path d="M7 9.5h8.2c1.6 0 2.6 1 2.6 2.5V24H9.4C8 24 7 23 7 21.6V9.5Z" fill="currentColor" />
            <path d="M25 9.5h-8.2c-1.6 0-2.6 1-2.6 2.5V24h8.4c1.4 0 2.4-1 2.4-2.4V9.5Z" fill="currentColor" opacity="0.75" />
            <path d="M16 12.2V24" stroke="#fffdf8" strokeWidth="1.5" />
          </>
        ) : null}
        {area === "Business" ? (
          <>
            <path d="M16 4.8c3.4 3.2 5.2 6.8 5.2 10.4 0 2.2-.8 4-2.2 5.4H13c-1.4-1.4-2.2-3.2-2.2-5.4 0-3.6 1.8-7.2 5.2-10.4Z" fill="currentColor" />
            <circle cx="16" cy="13.4" r="1.7" fill="#fffdf8" />
            <path d="M12.4 21.2 10 26.4h4.1l1.9-3.2 1.9 3.2H22l-2.4-5.2" fill="currentColor" opacity="0.85" />
          </>
        ) : null}
        {area === "Home" ? (
          <>
            <path d="m5.5 15.2 10.5-8.4 10.5 8.4V26H19.2v-6.2h-6.4V26H5.5V15.2Z" fill="currentColor" />
            <path d="M22.8 9.2c1.8.2 3.2 1.6 3.4 3.4-2 .1-3.6-1.2-3.4-3.4Z" fill="#6B8F71" />
          </>
        ) : null}
        {area === "Finances" ? (
          <>
            <ellipse cx="15" cy="18" rx="8.4" ry="6.6" fill="currentColor" />
            <ellipse cx="23.2" cy="18.2" rx="3.1" ry="2.5" fill="currentColor" />
            <circle cx="24.2" cy="17.6" r="0.7" fill="#fffdf8" />
            <circle cx="25.4" cy="17.6" r="0.7" fill="#fffdf8" />
            <path d="M12.2 11.6 14.8 8.8l2.2 2.6" fill="currentColor" />
            <circle cx="11.6" cy="16.8" r="1.15" fill="#fffdf8" />
            <path d="M11.4 24.4v2.2M18.2 24.4v2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            <path d="M12.6 13.4h5.2" stroke="#fffdf8" strokeWidth="1.5" strokeLinecap="round" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
