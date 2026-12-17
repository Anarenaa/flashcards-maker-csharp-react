import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  isTheOnlyUserMode: boolean;
  activeUserKey: string | null;
  soloModeByUser: Record<string, boolean>;
  setTheOnlyUserMode: (value: boolean) => void;
  syncUser: (userKey: string | null) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isTheOnlyUserMode: false,
      activeUserKey: null,
      soloModeByUser: {},
      setTheOnlyUserMode: (value) =>
        set((state) => {
          const next = Boolean(value);
          return {
            isTheOnlyUserMode: next,
            soloModeByUser: state.activeUserKey
              ? { ...state.soloModeByUser, [state.activeUserKey]: next }
              : state.soloModeByUser,
          };
        }),
      syncUser: (userKey) =>
        set((state) => ({
          activeUserKey: userKey,
          isTheOnlyUserMode: userKey
            ? Boolean(state.soloModeByUser[userKey])
            : false,
        })),
    }),
    {
      name: "flashcards-app-settings",
      partialize: (state) => ({ soloModeByUser: state.soloModeByUser }),
    },
  ),
);
