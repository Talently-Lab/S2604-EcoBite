import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockCoverageZones, mockGeneralSettings } from "../data/mockAdmin";
import type { GeneralSettings } from "../types";

type SettingsState = {
  general: GeneralSettings;
  coverageZones: string[];
  updateGeneral: (values: GeneralSettings) => void;
  addZone: (zone: string) => void;
  removeZone: (zone: string) => void;
};

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      general: mockGeneralSettings,
      coverageZones: mockCoverageZones,
      updateGeneral: (general) => set({ general }),
      addZone: (zone) =>
        set(({ coverageZones }) => ({
          coverageZones: [...coverageZones, zone],
        })),
      removeZone: (zone) =>
        set(({ coverageZones }) => ({
          coverageZones: coverageZones.filter((item) => item !== zone),
        })),
    }),
    {
      name: "ecobite-admin-settings",
      partialize: ({ general, coverageZones }) => ({ general, coverageZones }),
      skipHydration: true,
    },
  ),
);
