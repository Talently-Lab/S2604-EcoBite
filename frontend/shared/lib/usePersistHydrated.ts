import { useSyncExternalStore } from "react";

type PersistApi = {
  // Undefined on the server: zustand only attaches `persist` when storage exists.
  persist?: {
    hasHydrated: () => boolean;
    onFinishHydration: (listener: () => void) => () => void;
    rehydrate: () => Promise<void> | void;
  };
};

/**
 * Stores created with zustand's `persist` + `skipHydration: true` render the
 * seed on the server and on the first client render (no hydration mismatch),
 * then load localStorage when the layout calls `rehydrate()`.
 *
 * Returns `true` once the store holds the saved data.
 */
export function usePersistHydrated(store: PersistApi) {
  return useSyncExternalStore(
    (listener) => store.persist?.onFinishHydration(listener) ?? (() => {}),
    () => store.persist?.hasHydrated() ?? false,
    () => false,
  );
}
