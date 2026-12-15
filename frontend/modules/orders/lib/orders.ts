import type { OrderStatus } from "@/shared/types/order";

/** Status flow the restaurant moves an order through. */
export const ORDER_FLOW: OrderStatus[] = [
  "pending",
  "preparing",
  "ready",
  "onTheWay",
  "delivered",
];

export const nextStepLabels: Partial<Record<OrderStatus, string>> = {
  pending: "Aceptar pedido",
  preparing: "Marcar como listo",
  ready: "Marcar en camino",
  onTheWay: "Marcar como entregado",
};

export function getNextStatus(status: OrderStatus): OrderStatus | null {
  const index = ORDER_FLOW.indexOf(status);
  return index >= 0 && index < ORDER_FLOW.length - 1
    ? ORDER_FLOW[index + 1]
    : null;
}
