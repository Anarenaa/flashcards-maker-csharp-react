import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  isTheOnlyUserMode: boolean;
  setTheOnlyUserMode: (value: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      isTheOnlyUserMode: false,
      setTheOnlyUserMode: (value) => set({ isTheOnlyUserMode: Boolean(value) }),
    }),
    {
      name: "flashcards-app-settings",
    },
  ),
);
