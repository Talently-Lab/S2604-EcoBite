"use client";

import { useEffect } from "react";
import { rehydrateSharedStores } from "@/shared/stores";

/** Mounted by the layouts: loads the shared stores from localStorage after the first render. */
export function SharedStoresHydrator() {
  useEffect(() => {
    rehydrateSharedStores();
  }, []);
  return null;
}
