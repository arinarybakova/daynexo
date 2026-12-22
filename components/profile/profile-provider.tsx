"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_PROFILE,
  LEGACY_PROFILE_STORE_KEY,
  PROFILE_STORE_KEY,
  readProfile,
  writeProfile,
  type AvatarId,
  type ProfileStore,
} from "@/lib/profile";

type ProfileContextValue = {
  profile: ProfileStore;
  setAvatarId: (avatarId: AvatarId) => void;
  setDisplayName: (displayName: string) => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

let snapshot: ProfileStore = DEFAULT_PROFILE;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (!hydrated && typeof window !== "undefined") {
    snapshot = readProfile();
    hydrated = true;
  }

  listeners.add(listener);

  function onStorage(event: StorageEvent) {
    if (event.key === PROFILE_STORE_KEY || event.key === LEGACY_PROFILE_STORE_KEY) {
      snapshot = readProfile();
      emit();
    }
  }

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return DEFAULT_PROFILE;
}

function updateProfile(updater: (current: ProfileStore) => ProfileStore) {
  snapshot = updater(hydrated ? snapshot : readProfile());
  hydrated = true;
  writeProfile(snapshot);
  emit();
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const profile = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setAvatarId = useCallback((avatarId: AvatarId) => {
    updateProfile((current) => ({ ...current, avatarId }));
  }, []);

  const setDisplayName = useCallback((displayName: string) => {
    updateProfile((current) => ({
      ...current,
      displayName: displayName.trim().slice(0, 40),
    }));
  }, []);

  const value = useMemo(
    () => ({ profile, setAvatarId, setDisplayName }),
    [profile, setAvatarId, setDisplayName],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) {
    throw new Error("useProfile must be used within ProfileProvider");
  }
  return context;
}
