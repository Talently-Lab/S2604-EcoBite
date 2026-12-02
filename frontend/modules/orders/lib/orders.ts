import type { OrderStatus } from "../components/OrderStatusBadge";
import type { Order } from "../types";

export const ORDER_FLOW: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "delivered",
];

export const orderStatusLabels: Record<OrderStatus, string> = {
  pending: "Pendiente",
  preparing: "En preparación",
  ready: "Listo para retirar",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

export const nextStepLabels: Partial<Record<OrderStatus, string>> = {
  pending: "Aceptar pedido",
  preparing: "Marcar como listo",
  ready: "Marcar como entregado",
};

export function getNextStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_FLOW.indexOf(status);
  return index >= 0 && index < ORDER_FLOW.length - 1
    ? ORDER_FLOW[index + 1]
    : null;
}

export function getOrderTotal(order: Order) {
  return order.items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
}

const timeFormatter = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
});
const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "short",
});

/** "Hoy, 14:32" or "28 nov, 14:32". */
export function formatOrderDate(iso: string) {
  const date = new Date(iso);
  const isToday = date.toDateString() === new Date().toDateString();

  return `${isToday ? "Hoy" : dateFormatter.format(date)}, ${timeFormatter.format(date)}`;
}
