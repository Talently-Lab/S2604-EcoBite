"use client";

import { useEffect } from "react";
import { syncSession } from "@/shared/services/sessionService";
import { rehydrateSharedStores } from "@/shared/stores";

/**
 * Mounted by the layouts: loads the shared stores from localStorage after the
 * first render, then checks the saved session against the backend.
 */
export function SharedStoresHydrator() {
  useEffect(() => {
    rehydrateSharedStores();
    void syncSession();
  }, []);
  return null;
}
