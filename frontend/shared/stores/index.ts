import { useCartStore } from "./cartStore";
import { useCatalogStore } from "./catalogStore";
import { useDishesStore } from "./dishesStore";
import { useOrdersStore } from "./ordersStore";

export { useCartStore, selectCartCount } from "./cartStore";
export { useCatalogStore } from "./catalogStore";
export { useDishesStore, type DishValues } from "./dishesStore";
export { useOrdersStore } from "./ordersStore";
export { useSessionStore } from "./sessionStore";

/**
 * Loads the saved data of every shared store. Layouts call it once mounted.
 */
export function rehydrateSharedStores() {
  void useCatalogStore.persist.rehydrate();
  void useDishesStore.persist.rehydrate();
  void useCartStore.persist.rehydrate();
  void useOrdersStore.persist.rehydrate();
}
