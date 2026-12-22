import type { AreaName } from "@/lib/tasks";
import { AREA_MARKS } from "@/lib/area-marks";

export function AreaIcon({
  area,
  size = "md",
}: {
  area: AreaName;
  size?: "xs" | "sm" | "md" | "lg";
}) {
  const mark = AREA_MARKS[area];
  const box =
    size === "xs"
      ? "h-4 w-4 rounded-md"
      : size === "sm"
        ? "h-8 w-8 rounded-[1.05rem]"
        : size === "lg"
          ? "h-12 w-12 rounded-[1.05rem]"
          : "h-11 w-11 rounded-[1.05rem]";
  const glyph =
    size === "xs" ? "h-3 w-3" : size === "sm" ? "h-5 w-5" : size === "lg" ? "h-7 w-7" : "h-6 w-6";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${box}`}
      style={{ background: mark.soft, color: mark.solid }}
    >
      <svg viewBox="0 0 32 32" className={glyph} fill="none">
        {area === "Health" ? (
          <path
            d="M16 26s-9.5-5.8-9.5-12.2A5.2 5.2 0 0 1 16 9.4a5.2 5.2 0 0 1 9.5 4.4C25.5 20.2 16 26 16 26Z"
            fill="currentColor"
          />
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
            <rect x="6" y="12" width="20" height="13" rx="2.5" fill="currentColor" />
            <path d="M12 12V10.2A2.2 2.2 0 0 1 14.2 8h3.6A2.2 2.2 0 0 1 20 10.2V12" stroke="currentColor" strokeWidth="2" />
          </>
        ) : null}
        {area === "Business" ? (
          <>
            <rect x="6" y="16" width="4.5" height="9" rx="1.2" fill="currentColor" opacity="0.55" />
            <rect x="13.7" y="10" width="4.5" height="15" rx="1.2" fill="currentColor" />
            <rect x="21.4" y="13" width="4.5" height="12" rx="1.2" fill="currentColor" opacity="0.75" />
          </>
        ) : null}
        {area === "Home" ? (
          <path d="m5.5 15.2 10.5-8.4 10.5 8.4V26H19.2v-6.2h-6.4V26H5.5V15.2Z" fill="currentColor" />
        ) : null}
        {area === "Finances" ? (
          <>
            <ellipse cx="15" cy="18" rx="8.4" ry="6.6" fill="currentColor" />
            <ellipse cx="23.2" cy="18.2" rx="3.1" ry="2.5" fill="currentColor" />
            <path d="M12.2 11.6 14.8 8.8l2.2 2.6" fill="currentColor" />
            <circle cx="11.6" cy="16.8" r="1.15" fill="#fffdfb" />
            <path d="M11.4 24.4v2.2M18.2 24.4v2.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
