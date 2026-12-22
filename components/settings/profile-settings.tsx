"use client";

import { useEffect, useState } from "react";
import { useProfile } from "@/components/profile/profile-provider";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { AVATARS } from "@/lib/profile";

export function ProfileSettings() {
  const { profile, setAvatarId, setDisplayName } = useProfile();
  const [nameDraft, setNameDraft] = useState(profile.displayName);

  useEffect(() => {
    setNameDraft(profile.displayName);
  }, [profile.displayName]);

  return (
    <section className="surface-card rounded-3xl p-5">
      <div className="flex items-center gap-4">
        <AvatarMark avatarId={profile.avatarId} size="lg" />
        <div>
          <h2 className="font-serif text-xl">Profile</h2>
          <p className="mt-1 text-sm text-muted">
            Choose an avatar for this device. Nothing is uploaded.
          </p>
        </div>
      </div>

      <label className="mt-5 block text-sm font-semibold" htmlFor="display-name">
        Display name
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="display-name"
          value={nameDraft}
          onChange={(event) => setNameDraft(event.target.value)}
          placeholder="Optional"
          maxLength={40}
          className="min-w-[12rem] flex-1 rounded-2xl border border-line bg-background px-3 py-2.5 text-sm"
        />
        <button
          type="button"
          onClick={() => setDisplayName(nameDraft)}
          className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Save name
        </button>
      </div>

      <p className="mt-5 text-sm font-semibold">Avatar</p>
      <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {AVATARS.map((avatar) => {
          const selected = profile.avatarId === avatar.id;
          return (
            <li key={avatar.id}>
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`Choose ${avatar.label} avatar`}
                onClick={() => setAvatarId(avatar.id)}
                className={`flex w-full flex-col items-center gap-2 rounded-2xl border px-2 py-3 transition-colors ${
                  selected
                    ? "border-green-700 bg-green-100"
                    : "border-line bg-background hover:bg-beige-100"
                }`}
              >
                <AvatarMark avatarId={avatar.id} size="md" />
                <span className="text-xs font-semibold">{avatar.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
