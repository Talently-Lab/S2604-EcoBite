import type { Order, OrderStatus } from "@/shared/types/order";

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente",
  preparing: "En preparación",
  ready: "Listo",
  onTheWay: "En camino",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const orderPaidTotal = (order: Order) =>
  order.total + (order.deliveryFee ?? 0);

export type OrderGroup = {
  groupId: string;
  createdAt: string;
  orders: Order[];
};

export function groupOrders(orders: Order[]): OrderGroup[] {
  const groups = new Map<string, OrderGroup>();
  for (const order of orders) {
    const group = groups.get(order.groupId);
    if (group) group.orders.push(order);
    else
      groups.set(order.groupId, {
        groupId: order.groupId,
        createdAt: order.createdAt,
        orders: [order],
      });
  }

  return [...groups.values()].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function summarizeImpact(orders: Order[]) {
  const counted = orders.filter((order) => order.status !== "cancelled");
  return {
    co2SavedKg: counted.reduce((sum, order) => sum + order.co2SavedKg, 0),
    packages: counted.reduce((sum, order) => sum + order.packagesCount, 0),
    orders: counted.length,
  };
}

const timeFormatter = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
});
const dayFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
});

export function formatOrderDate(iso: string) {
  const date = new Date(iso);
  const isToday = date.toDateString() === new Date().toDateString();

  return `${isToday ? "Hoy" : dayFormatter.format(date)}, ${timeFormatter.format(date)}`;
}
