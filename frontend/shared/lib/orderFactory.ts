import {
  countPackages,
  estimateCo2SavedKg,
  linesSubtotal,
  transportOptions,
  type DeliveryZone,
} from "@/shared/lib/delivery";
import type { PackagingType } from "@/shared/types/dish";
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  TransportType,
} from "@/shared/types/order";

export type OrderLineInput = {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  packagingType: PackagingType | null;
};

export type BuildOrderInput = {
  id: string;
  groupId: string;
  restaurantId: number;
  restaurantName: string;
  customer: { id: string; name: string; phone?: string };
  /** Street, number and apartment (the zone is appended). */
  street: string;
  zone: DeliveryZone;
  transport: TransportType;
  lines: OrderLineInput[];
  createdAt: string;
  status?: OrderStatus;
  paymentMethod?: PaymentMethod;
  notes?: string;
};

export function buildOrder(input: BuildOrderInput): Order {
  const status = input.status ?? "pending";
  return {
    id: input.id,
    groupId: input.groupId,
    restaurantId: input.restaurantId,
    restaurantName: input.restaurantName,
    customerId: input.customer.id,
    customerName: input.customer.name,
    customerPhone: input.customer.phone || undefined,
    address: `${input.street}, ${input.zone}`,
    createdAt: input.createdAt,
    status,
    items: input.lines.map(({ productId, name, quantity, unitPrice }) => ({
      productId,
      name,
      quantity,
      unitPrice,
    })),
    total: linesSubtotal(input.lines),
    transport: input.transport,
    co2SavedKg:
      status === "cancelled"
        ? 0
        : estimateCo2SavedKg(input.zone, input.transport),
    packagesCount: countPackages(input.lines),
    deliveryFee: transportOptions[input.transport].fee,
    paymentMethod: input.paymentMethod,
    notes: input.notes || undefined,
  };
}

export function nextOrderIds(orders: { id: string }[], count: number) {
  const max = orders.reduce((highest, order) => {
    const number = Number(order.id.replace(/\D/g, ""));
    return Number.isFinite(number) ? Math.max(highest, number) : highest;
  }, 2000);

  return Array.from({ length: count }, (_, index) => `EB-${max + index + 1}`);
}

/** Id shared by the orders of one checkout (`grupo_pedido_id`). */
export const newGroupId = () => `G-${Date.now().toString(36).toUpperCase()}`;
