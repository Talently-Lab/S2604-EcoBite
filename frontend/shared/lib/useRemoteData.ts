import { useCallback, useEffect, useState } from "react";
import { apiErrorMessage } from "@/shared/lib/api";

export type RemoteData<T> = {
  data: T | null;
  loading: boolean;
  /** Message to show, or `null`. */
  error: string | null;
  /** Loads the data again (after a change), keeping the current data meanwhile. */
  reload: () => void;
};

type Loaded<T> = { key: string; data: T | null; error: string | null };

/**
 * Data read from the backend with `load`. It loads again when `key` changes
 * (pass the values `load` depends on) or when `reload` is called.
 */
export function useRemoteData<T>(
  load: () => Promise<T>,
  key: string,
): RemoteData<T> {
  const [loaded, setLoaded] = useState<Loaded<T> | null>(null);
  const [version, setVersion] = useState(0);
  const reload = useCallback(() => setVersion((value) => value + 1), []);

  useEffect(() => {
    let ignore = false;
    load()
      .then((data) => {
        if (!ignore) setLoaded({ key, data, error: null });
      })
      .catch((error) => {
        if (!ignore) setLoaded({ key, data: null, error: apiErrorMessage(error) });
      });
    return () => {
      ignore = true;
    };
    // `load` is a new function each render: `key` says when it really changed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, version]);

  const current = loaded?.key === key ? loaded : null;
  return {
    data: current?.data ?? null,
    loading: current === null,
    error: current?.error ?? null,
    reload,
  };
}
