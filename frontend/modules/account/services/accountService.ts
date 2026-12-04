import { useMemo } from "react";
import { USE_MOCKS } from "@/shared/config/env";
import { useNow } from "@/shared/lib/useNow";
import { getLineIssue } from "@/shared/lib/useUnavailableLines";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import {
  useCatalogStore,
  useDishesStore,
  useOrdersStore,
} from "@/shared/stores";
import type { CartLine } from "@/shared/types/cart";
import type { Dish } from "@/shared/types/dish";
import type { Order } from "@/shared/types/order";
import type { CatalogRestaurant } from "@/shared/types/restaurant";

export type CustomerOrders = {
  orders: Order[];
  loading: boolean;
  error: string | null;
};

const NO_ORDERS: Order[] = [];

function useMockCustomerOrders(customerId: string): CustomerOrders {
  const allOrders = useOrdersStore((state) => state.orders);
  const hydrated = usePersistHydrated(useOrdersStore);
  const orders = useMemo(
    () => allOrders.filter((order) => order.customerId === customerId),
    [allOrders, customerId],
  );
  return { orders, loading: !hydrated, error: null };
}

function useApiCustomerOrders(customerId: string): CustomerOrders {
  // TODO: GET /orders/me, mapping `pedidos` (Spanish fields) to `Order`.
  void customerId;
  return {
    orders: NO_ORDERS,
    loading: false,
    error: "El historial todavía no está conectado con el servidor.",
  };
}

/** Orders of the logged-in customer. */
export const useCustomerOrders = USE_MOCKS
  ? useMockCustomerOrders
  : useApiCustomerOrders;

export type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function cancelOrder(order: Order): Promise<ActionResult> {
  if (order.status !== "pending") {
    return { success: false, error: "Solo podés cancelar pedidos pendientes" };
  }
  if (USE_MOCKS) {
    useOrdersStore.getState().setStatus(order.id, "cancelled");
    return { success: true };
  }
  // TODO: the backend only lets restaurants change the status (PATCH /orders/:id/status).
  return {
    success: false,
    error:
      "Todavía no se puede cancelar desde la app. Escribinos y lo resolvemos.",
  };
}

export type ClosedRestaurant = { restaurantName: string; opensAt: string };

/** Result of rebuilding the cart from a past purchase. */
export type ReorderPlan = {
  lines: CartLine[];
  /** Products left out because they can't be ordered anymore. */
  unavailable: number;
  /** Closed restaurants (by schedule) whose products were left out. */
  closed: ClosedRestaurant[];
};

function planReorder(
  orders: Order[],
  restaurants: CatalogRestaurant[],
  dishes: Dish[],
  now: Date,
): ReorderPlan {
  const lines: CartLine[] = [];
  const closed = new Map<number, ClosedRestaurant>();
  let unavailable = 0;

  for (const order of orders) {
    for (const item of order.items) {
      const issue = getLineIssue(
        { productId: item.productId, restaurantId: order.restaurantId },
        restaurants,
        dishes,
        now,
      );
      if (issue?.kind === "restaurantClosed") {
        closed.set(order.restaurantId, {
          restaurantName: order.restaurantName,
          opensAt: issue.opensAt,
        });
        continue;
      }
      const restaurant = restaurants.find((entry) => entry.id === order.restaurantId);
      const dish = dishes.find((entry) => entry.id === item.productId);
      if (issue || !restaurant || !dish) {
        unavailable += 1;
        continue;
      }
      lines.push({
        productId: dish.id,
        restaurantId: restaurant.id,
        restaurantName: restaurant.name,
        name: dish.name,
        unitPrice: dish.price,
        quantity: item.quantity,
        packagingType: dish.packagingType,
      });
    }
  }
  return { lines, unavailable, closed: [...closed.values()] };
}

/**
 * Cart lines to order a past purchase again, with current prices. Skips
 * products that can't be ordered anymore and those of closed restaurants.
 */
export function buildReorderLines(orders: Order[]): ReorderPlan {
  if (!USE_MOCKS) {
    // TODO: the backend validates products and opening hours on POST /orders.
    return {
      lines: orders.flatMap((order) =>
        order.items.map((item) => ({
          productId: item.productId,
          restaurantId: order.restaurantId,
          restaurantName: order.restaurantName,
          name: item.name,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          packagingType: null,
        })),
      ),
      unavailable: 0,
      closed: [],
    };
  }

  const { restaurants } = useCatalogStore.getState();
  const { dishes } = useDishesStore.getState();
  return planReorder(orders, restaurants, dishes, new Date());
}

const NOT_BLOCKED: ClosedRestaurant[] = [];

function useMockReorderBlockedBy(orders: Order[]): ClosedRestaurant[] {
  const restaurants = useCatalogStore((state) => state.restaurants);
  const dishes = useDishesStore((state) => state.dishes);
  const now = useNow();
  return useMemo(() => {
    const plan = planReorder(orders, restaurants, dishes, now);
    return plan.lines.length === 0 ? plan.closed : NOT_BLOCKED;
  }, [orders, restaurants, dishes, now]);
}

function useApiReorderBlockedBy(orders: Order[]): ClosedRestaurant[] {
  void orders;
  return NOT_BLOCKED;
}

/**
 * Closed restaurants that keep a purchase from being ordered again right now:
 * not empty only when nothing of it can be added because of them.
 */
export const useReorderBlockedBy = USE_MOCKS
  ? useMockReorderBlockedBy
  : useApiReorderBlockedBy;
