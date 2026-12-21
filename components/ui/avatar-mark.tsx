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
      style={{ background: `${avatar.accent}22` }}
    >
      <svg viewBox="0 0 40 40" className="h-[58%] w-[58%]" fill="none">
        {avatarId === "leaf" ? (
          <path
            d="M20 6c8 4 12 12 12 20-8 0-16-4-20-12 4-4 8-6 8-8Z"
            stroke={avatar.accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null}
        {avatarId === "sun" ? (
          <>
            <circle cx="20" cy="20" r="7" stroke={avatar.accent} strokeWidth="2.4" />
            <path
              d="M20 6v3M20 31v3M6 20h3M31 20h3M9.5 9.5l2.2 2.2M28.3 28.3l2.2 2.2M9.5 30.5l2.2-2.2M28.3 11.7l2.2-2.2"
              stroke={avatar.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </>
        ) : null}
        {avatarId === "paw" ? (
          <>
            <circle cx="13" cy="14" r="3" stroke={avatar.accent} strokeWidth="2.2" />
            <circle cx="27" cy="14" r="3" stroke={avatar.accent} strokeWidth="2.2" />
            <circle cx="10" cy="22" r="2.6" stroke={avatar.accent} strokeWidth="2.2" />
            <circle cx="30" cy="22" r="2.6" stroke={avatar.accent} strokeWidth="2.2" />
            <ellipse cx="20" cy="26" rx="6" ry="5" stroke={avatar.accent} strokeWidth="2.2" />
          </>
        ) : null}
        {avatarId === "book" ? (
          <path
            d="M10 10h9c2 0 3 1 3 3v15c0-2-1-3-3-3h-9V10Zm11 0h9v15h-9c-2 0-3 1-3 3V13c0-2 1-3 3-3Z"
            stroke={avatar.accent}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : null}
        {avatarId === "home" ? (
          <path
            d="M8 18 20 8l12 10v12H24v-8h-8v8H8V18Z"
            stroke={avatar.accent}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : null}
        {avatarId === "star" ? (
          <path
            d="m20 7 3.2 6.6 7.3 1-5.3 5.1 1.3 7.3L20 23.8 13.5 27l1.3-7.3L9.5 14.6l7.3-1L20 7Z"
            stroke={avatar.accent}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : null}
      </svg>
      <span className="sr-only">{avatar.label}</span>
    </span>
  );
}
