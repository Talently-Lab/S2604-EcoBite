import { API_URL, USE_MOCKS } from "@/shared/config/env";
import { useCartStore, useSessionStore } from "@/shared/stores";
import type { ProfileValues } from "@/shared/types/session";

/**
 * Ends the session and empties the cart (the cart belongs to the session).
 */
export async function logout() {
  if (!USE_MOCKS && API_URL) {
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // The local session is cleared anyway.
    }
  }
  const cart = useCartStore.getState();
  cart.close();
  cart.clear();
  useSessionStore.getState().signOut();
}

export async function saveProfile(
  values: ProfileValues,
): Promise<{ success: true } | { success: false; error: string }> {
  if (!USE_MOCKS) {
    // TODO: PATCH /users/me with `nombre`, `email`, `telefono`, `direccion`, `zona`
    // (endpoint pending, see docs/client-flow-decisions.md §7). Until then only this browser keeps the changes.
  }
  useSessionStore.getState().updateProfile(values);
  return { success: true };
}
