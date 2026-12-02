import { createMockStore } from "@/shared/lib/createMockStore";
import { mockRestaurantOrders } from "../data/mockOrders";

/** Orders of the logged-in restaurant (mock, UI only). */
export const useRestaurantOrders = createMockStore("ecobite-restaurant-orders", mockRestaurantOrders);
