"use client";

import Link from "next/link";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { useProfile } from "@/components/profile/profile-provider";

export function ShellAvatar() {
  const { profile } = useProfile();
  const label = profile.displayName ? `${profile.displayName} profile` : "Open profile settings";

  return (
    <Link
      href="/settings"
      aria-label={label}
      className="inline-flex rounded-full transition-transform hover:-translate-y-0.5"
    >
      <AvatarMark avatarId={profile.avatarId} size="sm" />
    </Link>
  );
}
