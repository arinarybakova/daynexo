export const PROFILE_STORE_KEY = "daynexo.profile.v1";
export const LEGACY_PROFILE_STORE_KEY = "my-life.profile.v1";

export const AVATARS = [
  { id: "leaf", label: "Leaf", accent: "#557A5C" },
  { id: "sun", label: "Sun", accent: "#C4A35A" },
  { id: "paw", label: "Paw", accent: "#9270B8" },
  { id: "book", label: "Book", accent: "#6B8F71" },
  { id: "home", label: "Home", accent: "#8A7355" },
  { id: "star", label: "Star", accent: "#B07AA8" },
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
