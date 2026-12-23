"use client";

import { useState } from "react";
import { useProfile } from "@/components/profile/profile-provider";
import { AvatarMark } from "@/components/ui/avatar-mark";
import { AVATARS } from "@/lib/profile";

export function ProfileSettings() {
  const { profile, setAvatarId, setDisplayName } = useProfile();
  const [draft, setDraft] = useState<string | null>(null);
  const nameDraft = draft ?? profile.displayName;

  return (
    <section className="surface-card rounded-[1.6rem] p-5">
      <div className="flex items-center gap-4">
        <AvatarMark avatarId={profile.avatarId} size="lg" />
        <div>
          <h2 className="font-serif text-2xl tracking-tight">
            {profile.displayName || "Your profile"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Choose a cute illustrated boy or girl avatar for this device. Photo upload comes later.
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
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Optional"
          maxLength={40}
          className="min-w-[12rem] flex-1 rounded-2xl border border-line bg-background px-3 py-2.5 text-sm"
        />
        <button
          type="button"
          onClick={() => {
            setDisplayName(nameDraft);
            setDraft(null);
          }}
          className="rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Save name
        </button>
      </div>

      <p className="mt-5 text-sm font-semibold">Choose a cute avatar</p>
      <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
        {AVATARS.map((avatar) => {
          const selected = profile.avatarId === avatar.id;
          return (
            <li key={avatar.id}>
              <button
                type="button"
                aria-pressed={selected}
                aria-label={`Choose ${avatar.label} avatar`}
                onClick={() => setAvatarId(avatar.id)}
                className={`relative flex w-full flex-col items-center gap-2 rounded-[1.35rem] border px-2 py-3 transition-colors ${
                  selected
                    ? "border-green-700 bg-green-100"
                    : "border-line bg-background hover:bg-beige-100"
                }`}
              >
                <AvatarMark avatarId={avatar.id} size="md" shape="tile" />
                <span className="text-xs font-semibold">{avatar.label}</span>
                {selected ? (
                  <span className="absolute right-1.5 top-1.5 grid h-4 w-4 place-items-center rounded-full bg-green-700 text-[10px] text-white">
                    ✓
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
