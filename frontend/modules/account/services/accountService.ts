import { useMemo } from "react";
import { apiErrorMessage } from "@/shared/lib/api";
import { useNow } from "@/shared/lib/useNow";
import { useRemoteData, type RemoteData } from "@/shared/lib/useRemoteData";
import {
  getLineIssue,
  useCatalogFor,
} from "@/shared/lib/useUnavailableLines";
import {
  getCatalogFor,
  type CatalogSnapshot,
} from "@/shared/services/catalogService";
import { cancelMyOrder, getMyOrders } from "@/shared/services/ordersService";
import type { CartLine } from "@/shared/types/cart";
import type { Order } from "@/shared/types/order";
import type { SessionUser } from "@/shared/types/session";

/** Orders of the logged-in customer. */
export function useCustomerOrders(user: SessionUser): RemoteData<Order[]> {
  return useRemoteData(
    () => getMyOrders({ id: user.id, name: user.name }),
    `orders:${user.id}`,
  );
}

export type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function cancelOrder(order: Order): Promise<ActionResult> {
  if (order.status !== "pending") {
    return { success: false, error: "Solo podés cancelar pedidos pendientes" };
  }
  try {
    await cancelMyOrder(order.id);
    return { success: true };
  } catch (error) {
    return { success: false, error: apiErrorMessage(error) };
  }
}

/** A closed restaurant. `opensAt` is `null` when it has no hours for today. */
export type ClosedRestaurant = {
  restaurantName: string;
  opensAt: string | null;
};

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
  catalog: CatalogSnapshot,
  now: Date,
): ReorderPlan {
  const lines: CartLine[] = [];
  const closed = new Map<number, ClosedRestaurant>();
  let unavailable = 0;

  for (const order of orders) {
    const restaurant = catalog.restaurants.find(
      (entry) => entry.id === order.restaurantId,
    );
    const menu = catalog.menus.get(order.restaurantId) ?? [];
    for (const item of order.items) {
      const issue = getLineIssue(
        { productId: item.productId, restaurantId: order.restaurantId },
        catalog,
        now,
      );
      if (issue?.kind === "restaurantClosed") {
        closed.set(order.restaurantId, {
          restaurantName: order.restaurantName,
          opensAt: issue.opensAt,
        });
        continue;
      }
      const dish = menu.find((entry) => entry.id === item.productId);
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
export async function buildReorderLines(orders: Order[]): Promise<ReorderPlan> {
  const catalog = await getCatalogFor(
    orders.map((order) => order.restaurantId),
  );
  return planReorder(orders, catalog, new Date());
}

const NOT_BLOCKED: ClosedRestaurant[] = [];

/**
 * Closed restaurants that keep a purchase from being ordered again right now:
 * not empty only when nothing of it can be added because of them.
 */
export function useReorderBlockedBy(orders: Order[]): ClosedRestaurant[] {
  const catalog = useCatalogFor(orders.map((order) => order.restaurantId));
  const now = useNow();
  return useMemo(() => {
    if (!catalog) return NOT_BLOCKED;
    const plan = planReorder(orders, catalog, now);
    return plan.lines.length === 0 ? plan.closed : NOT_BLOCKED;
  }, [orders, catalog, now]);
}
