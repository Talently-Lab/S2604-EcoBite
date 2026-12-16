import type { Order } from "@/shared/types/order";
import type { Zone } from "@/shared/types/zone";
import type { Customer } from "../types";

/**
 * Customers of the restaurant, from its orders: one per customer, counting only
 * orders that weren't cancelled. Phone and zone come from their latest order.
 * Sorted by number of orders.
 */
export function customersFromOrders(orders: Order[], zones: Zone[]): Customer[] {
  const zoneNames = new Map(zones.map((zone) => [zone.id, zone.name]));
  const byCustomer = new Map<string, Customer>();

  const sorted = orders
    .filter((order) => order.status !== "cancelled")
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  for (const order of sorted) {
    const id = order.customerId || order.customerName;
    const current = byCustomer.get(id);
    const latest = {
      name: order.customerName || current?.name || "Cliente",
      email: order.customerEmail || current?.email || "",
      phone: order.customerPhone || current?.phone || "",
      zone:
        (order.zoneId !== null ? zoneNames.get(order.zoneId) : undefined) ||
        current?.zone ||
        "",
      lastOrderAt: order.createdAt,
    };
    byCustomer.set(id, {
      id,
      orders: (current?.orders ?? 0) + 1,
      totalSpent: (current?.totalSpent ?? 0) + order.total,
      co2SavedKg: (current?.co2SavedKg ?? 0) + order.co2SavedKg,
      firstOrderAt: current?.firstOrderAt ?? order.createdAt,
      ...latest,
    });
  }

  return [...byCustomer.values()].sort((a, b) => b.orders - a.orders);
}
