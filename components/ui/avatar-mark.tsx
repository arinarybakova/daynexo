import type { AvatarId } from "@/lib/profile";
import { AVATARS } from "@/lib/profile";

type AvatarMarkProps = {
  avatarId: AvatarId;
  size?: "sm" | "md" | "lg";
};

const SIZES = {
  sm: "h-9 w-9",
  md: "h-12 w-12",
  lg: "h-16 w-16",
};

export function AvatarMark({ avatarId, size = "md" }: AvatarMarkProps) {
  const avatar = AVATARS.find((item) => item.id === avatarId) ?? AVATARS[0];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center rounded-full border border-line ${SIZES[size]}`}
      style={{ background: `${avatar.accent}28` }}
    >
      <svg viewBox="0 0 40 40" className="h-[68%] w-[68%]" fill="none">
        {avatarId === "leaf" ? (
          <>
            <path d="M20 7c8.5 3.6 12.5 11.2 12.2 20.4C23 27 15.2 22.6 12 14.2 15.4 10.6 18 8.2 20 7Z" fill={avatar.accent} />
            <path d="M19.2 12.5c.4 5.2 2.4 9.4 6.4 13.2" stroke="#fffdf8" strokeWidth="1.6" strokeLinecap="round" />
          </>
        ) : null}
        {avatarId === "sun" ? (
          <>
            <circle cx="20" cy="20" r="7.2" fill={avatar.accent} />
            <path
              d="M20 6.5v3.2M20 30.3v3.2M6.5 20h3.2M30.3 20h3.2M10.2 10.2l2.3 2.3M27.5 27.5l2.3 2.3M10.2 29.8l2.3-2.3M27.5 12.5l2.3-2.3"
              stroke={avatar.accent}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </>
        ) : null}
        {avatarId === "paw" ? (
          <>
            <ellipse cx="20" cy="25.2" rx="7" ry="5.8" fill={avatar.accent} />
            <circle cx="12.2" cy="16.4" r="2.8" fill={avatar.accent} />
            <circle cx="27.8" cy="16.4" r="2.8" fill={avatar.accent} />
            <circle cx="14.6" cy="11.2" r="2.4" fill={avatar.accent} />
            <circle cx="25.4" cy="11.2" r="2.4" fill={avatar.accent} />
          </>
        ) : null}
        {avatarId === "book" ? (
          <>
            <path d="M8.5 11h9.4c1.8 0 2.9 1.1 2.9 2.8V29H11.2C9.6 29 8.5 27.9 8.5 26.3V11Z" fill={avatar.accent} />
            <path d="M31.5 11h-9.4c-1.8 0-2.9 1.1-2.9 2.8V29h9.6c1.6 0 2.7-1.1 2.7-2.7V11Z" fill={avatar.accent} opacity="0.75" />
          </>
        ) : null}
        {avatarId === "home" ? (
          <path d="M7.5 19.2 20 8.8l12.5 10.4V31H23.8v-7.2h-7.6V31H7.5V19.2Z" fill={avatar.accent} />
        ) : null}
        {avatarId === "star" ? (
          <path
            d="m20 7.2 3.4 6.9 7.6 1.1-5.5 5.3 1.3 7.6L20 24.6l-6.8 3.5 1.3-7.6-5.5-5.3 7.6-1.1L20 7.2Z"
            fill={avatar.accent}
          />
        ) : null}
      </svg>
      <span className="sr-only">{avatar.label}</span>
    </span>
  );
}
