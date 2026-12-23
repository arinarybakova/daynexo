export const PROFILE_STORE_KEY = "daynexo.profile.v1";
export const LEGACY_PROFILE_STORE_KEY = "my-life.profile.v1";

export const AVATARS = [
  { id: "leaf", label: "Lea", accent: "#C5D0A8", hair: "#5A3A2A", skin: "#F6CDB3", kind: "girl" },
  { id: "sun", label: "Sunny", accent: "#F6D2A8", hair: "#3D2A22", skin: "#F3C4A4", kind: "girl" },
  { id: "paw", label: "Nia", accent: "#BFE3D2", hair: "#4A342C", skin: "#E8B894", kind: "girl" },
  { id: "book", label: "Remy", accent: "#C9D4B0", hair: "#3A302C", skin: "#F0C8A4", kind: "boy" },
  { id: "home", label: "Luca", accent: "#F3D3B4", hair: "#6B442C", skin: "#F4CDB0", kind: "boy" },
  { id: "star", label: "Star", accent: "#D7C4EA", hair: "#6A3E58", skin: "#F2C4B0", kind: "girl" },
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
