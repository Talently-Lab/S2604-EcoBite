import { create } from "zustand";

type MyRestaurantState = {
  /** Name of the logged-in restaurant. `null` until it loads. */
  name: string | null;
  setName: (name: string) => void;
};

/**
 * Name shown in the portal sidebar. The layout loads it and the profile page
 * updates it after saving, so both show the same name.
 */
export const useMyRestaurantStore = create<MyRestaurantState>()((set) => ({
  name: null,
  setName: (name) => set({ name }),
}));
