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
      ? "h-5 w-5 rounded-lg"
      : size === "sm"
        ? "h-8 w-8 rounded-[1.05rem]"
        : size === "lg"
          ? "h-12 w-12 rounded-[1.15rem]"
          : "h-11 w-11 rounded-[1.15rem]";
  const glyph =
    size === "xs" ? "h-4 w-4" : size === "sm" ? "h-6 w-6" : size === "lg" ? "h-8 w-8" : "h-7 w-7";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center ${box}`}
      style={{ background: mark.soft }}
    >
      <svg viewBox="0 0 32 32" className={glyph} fill="none">
        {area === "Health" ? (
          <>
            <path
              d="M16 26.2s-9.8-6-9.8-12.4A5.4 5.4 0 0 1 16 8.8a5.4 5.4 0 0 1 9.8 5c0 6.4-9.8 12.4-9.8 12.4Z"
              fill="#F07186"
            />
            <path
              d="M12.2 13.2c.4-1.6 1.6-2.6 3-2.6"
              stroke="#fff"
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </>
        ) : null}
        {area === "Family" ? (
          <>
            <circle cx="11.4" cy="11.2" r="3.4" fill="#F0B27A" />
            <circle cx="21.2" cy="12.4" r="2.8" fill="#E39A5B" />
            <path d="M4.8 24.4c.9-4.4 3.6-6.6 6.6-6.6s5.7 2.2 6.6 6.6" fill="#F0B27A" />
            <path d="M17.2 24.4c.6-3 2.4-4.6 4.4-4.6 1.9 0 3.5 1.4 4.2 4.6" fill="#E39A5B" />
          </>
        ) : null}
        {area === "Pets" ? (
          <>
            <ellipse cx="16" cy="20.8" rx="6.4" ry="5.4" fill="#6FBF7E" />
            <circle cx="9" cy="13.4" r="2.5" fill="#6FBF7E" />
            <circle cx="23" cy="13.4" r="2.5" fill="#6FBF7E" />
            <circle cx="11.4" cy="8.6" r="2.1" fill="#6FBF7E" />
            <circle cx="20.6" cy="8.6" r="2.1" fill="#6FBF7E" />
            <circle cx="14.2" cy="20.2" r="0.9" fill="#fff" />
            <circle cx="17.8" cy="20.2" r="0.9" fill="#fff" />
          </>
        ) : null}
        {area === "Career" ? (
          <>
            <rect x="5.5" y="12" width="21" height="13.5" rx="3" fill="#C4A484" />
            <path
              d="M12 12V10.4A2.4 2.4 0 0 1 14.4 8h3.2A2.4 2.4 0 0 1 20 10.4V12"
              stroke="#8C6A4A"
              strokeWidth="2"
            />
            <rect x="13.4" y="16.4" width="5.2" height="3.2" rx="1" fill="#F6E7D4" />
          </>
        ) : null}
        {area === "Business" ? (
          <>
            <rect x="6" y="16.5" width="4.6" height="8.8" rx="1.3" fill="#8FCB9B" />
            <rect x="13.7" y="9.5" width="4.6" height="15.8" rx="1.3" fill="#4F9A62" />
            <rect x="21.4" y="13.2" width="4.6" height="12.1" rx="1.3" fill="#6FBF7E" />
          </>
        ) : null}
        {area === "Home" ? (
          <>
            <path d="m5.2 15.4 10.8-8.6 10.8 8.6V26H19.4v-6.4h-6.8V26H5.2V15.4Z" fill="#E0B07A" />
            <rect x="13.4" y="19.4" width="5.2" height="6.6" rx="1" fill="#FFF6EA" />
          </>
        ) : null}
        {area === "Finances" ? (
          <>
            <ellipse cx="14.6" cy="18.2" rx="8.6" ry="6.8" fill="#F0A0B0" />
            <ellipse cx="23.4" cy="18.4" rx="3.2" ry="2.6" fill="#E8899C" />
            <path d="M11.6 11.4 14.4 8.4l2.4 2.8" fill="#E8899C" />
            <circle cx="11.2" cy="16.8" r="1.2" fill="#fff" />
            <path d="M11.2 24.6v2.2M18.4 24.6v2.2" stroke="#E8899C" strokeWidth="1.8" strokeLinecap="round" />
          </>
        ) : null}
      </svg>
    </span>
  );
}
