"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ProfileSummary } from "@/lib/api";

const STORAGE_KEY = "nexthire-active-profile";

interface ProfileContextValue {
  profiles: ProfileSummary[];
  activeProfile: ProfileSummary | null;
  activeProfileId: string | null;
  setActiveProfileId: (id: string) => void;
  isLoading: boolean;
  refreshProfiles: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [activeProfileId, setActiveProfileIdState] = useState<string | null>(null);

  const { data: profiles = [], isLoading } = useQuery({
    queryKey: ["profiles"],
    queryFn: () => api.getProfiles(),
  });

  useEffect(() => {
    if (profiles.length === 0) return;

    const saved = localStorage.getItem(STORAGE_KEY);
    const valid = saved && profiles.some((p) => p.id === saved);
    const nextId = valid ? saved! : profiles[0].id;

    if (activeProfileId !== nextId && (!activeProfileId || !profiles.some((p) => p.id === activeProfileId))) {
      setActiveProfileIdState(nextId);
      localStorage.setItem(STORAGE_KEY, nextId);
    }
  }, [profiles, activeProfileId]);

  const setActiveProfileId = useCallback((id: string) => {
    setActiveProfileIdState(id);
    localStorage.setItem(STORAGE_KEY, id);
    queryClient.invalidateQueries({ queryKey: ["job-matches"] });
    queryClient.invalidateQueries({ queryKey: ["resume"] });
    queryClient.invalidateQueries({ queryKey: ["applications"] });
  }, [queryClient]);

  const activeProfile = profiles.find((p) => p.id === activeProfileId) ?? null;

  return (
    <ProfileContext.Provider
      value={{
        profiles,
        activeProfile,
        activeProfileId,
        setActiveProfileId,
        isLoading,
        refreshProfiles: () =>
          queryClient.invalidateQueries({ queryKey: ["profiles"] }).then(() => undefined),
      }}
    >
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used within ProfileProvider");
  return ctx;
}
