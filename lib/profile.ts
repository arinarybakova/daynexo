export const PROFILE_STORE_KEY = "daynexo.profile.v1";
export const LEGACY_PROFILE_STORE_KEY = "my-life.profile.v1";

export const AVATARS = [
  { id: "leaf", label: "Lea", accent: "#5EAE6E", hair: "#3F6B48", skin: "#F3C7A8" },
  { id: "sun", label: "Sunny", accent: "#E0A24A", hair: "#C9843A", skin: "#F6D0B0" },
  { id: "paw", label: "Nia", accent: "#9B7BC7", hair: "#6B4E8A", skin: "#E8B894" },
  { id: "book", label: "Remy", accent: "#6B8F71", hair: "#4A4038", skin: "#F0C8A4" },
  { id: "home", label: "Home", accent: "#D4A06A", hair: "#8A5A3A", skin: "#F4CDB0" },
  { id: "star", label: "Star", accent: "#C984B0", hair: "#7A4A68", skin: "#F2C4B0" },
] as const;

export type AvatarId = (typeof AVATARS)[number]["id"];

export type ProfileStore = {
  avatarId: AvatarId;
  displayName: string;
};

export const DEFAULT_PROFILE: ProfileStore = {
  avatarId: "leaf",
  displayName: "",
};

export function isAvatarId(value: string): value is AvatarId {
  return AVATARS.some((avatar) => avatar.id === value);
}

export function readProfile(): ProfileStore {
  if (typeof window === "undefined") {
    return DEFAULT_PROFILE;
  }

  try {
    const current = window.localStorage.getItem(PROFILE_STORE_KEY);
    const legacy = current ? null : window.localStorage.getItem(LEGACY_PROFILE_STORE_KEY);
    const raw = current ?? legacy;
    if (!raw) {
      return DEFAULT_PROFILE;
    }

    const parsed = JSON.parse(raw) as Partial<ProfileStore>;
    const avatarId =
      typeof parsed.avatarId === "string" && isAvatarId(parsed.avatarId)
        ? parsed.avatarId
        : DEFAULT_PROFILE.avatarId;
    const profile = {
      avatarId,
      displayName:
        typeof parsed.displayName === "string" ? parsed.displayName.trim().slice(0, 40) : "",
    };

    if (legacy) {
      writeProfile(profile);
    }

    return profile;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function writeProfile(profile: ProfileStore) {
  window.localStorage.setItem(PROFILE_STORE_KEY, JSON.stringify(profile));
  window.localStorage.removeItem(LEGACY_PROFILE_STORE_KEY);
}
