import Image from "next/image";
import type { AvatarId } from "@/lib/profile";
import { AVATARS } from "@/lib/profile";

type AvatarMarkProps = {
  avatarId: AvatarId;
  size?: "sm" | "md" | "lg";
  shape?: "circle" | "tile";
};

const SIZES = {
  sm: "h-9 w-9",
  md: "h-16 w-16",
  lg: "h-20 w-20",
};

const IMAGE_SIZES = {
  sm: "36px",
  md: "64px",
  lg: "80px",
};

export function AvatarMark({ avatarId, size = "md", shape = "circle" }: AvatarMarkProps) {
  const avatar = AVATARS.find((item) => item.id === avatarId) ?? AVATARS[0];
  const radius = shape === "tile" ? "rounded-[1.15rem]" : "rounded-full";

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex shrink-0 overflow-hidden border-2 border-white shadow-[0_8px_18px_rgba(92,72,58,0.12)] ${radius} ${SIZES[size]}`}
      style={{ background: "#F6EFE4" }}
    >
      <Image
        src={`/avatars/${avatar.id}.jpg`}
        alt=""
        fill
        sizes={IMAGE_SIZES[size]}
        className="object-cover object-center"
      />
      <span className="sr-only">{avatar.label}</span>
    </span>
  );
}
