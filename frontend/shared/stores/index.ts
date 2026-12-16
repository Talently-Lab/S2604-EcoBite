import { useCartStore } from "./cartStore";

export { useCartStore, selectCartCount } from "./cartStore";
export { useSessionStore } from "./sessionStore";

/**
 * Loads the saved data of every shared store. Layouts call it once mounted.
 */
export function rehydrateSharedStores() {
  void useCartStore.persist.rehydrate();
}
