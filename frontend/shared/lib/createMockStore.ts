import { useCallback, useSyncExternalStore } from "react";

type Updater<T> = (previous: T) => T;

/**
 * Keeps the data in localStorage so edits survive navigation and reloads.
 * Replace with the module's service once the API endpoint exists.
 */
export function createMockStore<T>(storageKey: string, seed: T) {
  let cache: T | null = null;
  const listeners = new Set<() => void>();

  function read(): T {
    if (cache !== null) return cache;
    try {
      const saved = window.localStorage.getItem(storageKey);
      cache = saved ? (JSON.parse(saved) as T) : seed;
    } catch {
      cache = seed;
    }
    return cache;
  }

  function write(updater: Updater<T>) {
    cache = updater(read());
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(cache));
    } catch {
      // Storage full or blocked: keep the in-memory value.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }

  return function useMockStore(): [T, (updater: Updater<T>) => void] {
    const value = useSyncExternalStore(subscribe, read, () => seed);
    const update = useCallback((updater: Updater<T>) => write(updater), []);
    return [value, update];
  };
}
