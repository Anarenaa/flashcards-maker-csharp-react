import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAppStore = create(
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
