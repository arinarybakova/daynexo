import type { AvatarId } from "@/lib/profile";
import { AVATARS } from "@/lib/profile";

type AvatarMarkProps = {
  avatarId: AvatarId;
  size?: "sm" | "md" | "lg";
};

const SIZES = {
  sm: "h-9 w-9",
  md: "h-14 w-14",
  lg: "h-20 w-20",
};

export function AvatarMark({ avatarId, size = "md" }: AvatarMarkProps) {
  const avatar = AVATARS.find((item) => item.id === avatarId) ?? AVATARS[0];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-center justify-center overflow-hidden rounded-full border-2 border-white shadow-[0_8px_18px_rgba(92,72,58,0.12)] ${SIZES[size]}`}
      style={{ background: `${avatar.accent}33` }}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <circle cx="32" cy="32" r="32" fill={`${avatar.accent}22`} />
        <ellipse cx="32" cy="54" rx="18" ry="12" fill={avatar.accent} opacity="0.85" />
        <circle cx="32" cy="30" r="13" fill={avatar.skin} />
        <path
          d="M18 30c1-12 8-18 14-18s13 6 14 18c-3-6-8-8-14-8s-11 2-14 8Z"
          fill={avatar.hair}
        />
        <circle cx="27" cy="30" r="1.5" fill="#3A3330" />
        <circle cx="37" cy="30" r="1.5" fill="#3A3330" />
        <path d="M28 36c1.4 1.6 6.6 1.6 8 0" stroke="#C47A72" strokeWidth="1.4" strokeLinecap="round" />
        {avatarId === "paw" || avatarId === "star" ? (
          <path d="M20 24c2-8 8-12 12-12 5 0 11 5 12 12" fill={avatar.hair} />
        ) : null}
        {avatarId === "book" ? (
          <rect x="22" y="27" width="20" height="7" rx="3.5" fill="none" stroke="#5A5148" strokeWidth="1.4" />
        ) : null}
      </svg>
      <span className="sr-only">{avatar.label}</span>
    </span>
  );
}
