import type { OrderStatus } from "./components/OrderStatusBadge";

export type OrderItem = {
  name: string;
  quantity: number;
  unitPrice: number;
};

export type Order = {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  /** ISO date-time. */
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  deliveryMethod: "bike" | "pickup";
  /** Note left by the customer at checkout. */
  notes?: string;
};
