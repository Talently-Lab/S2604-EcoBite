/** Front ↔ backend: pending/pendiente, preparing/en preparacion, ready/listo, delivered/entregado, cancelled/cancelado. */
export type OrderStatus = "pending" | "preparing" | "ready" | "delivered" | "cancelled";

/** Values of `factores_co2.tipo_transporte_ecobite`. */
export type TransportType = "bicicleta" | "moto_electrica" | "auto_electrico";

export type PaymentMethod = "card" | "mercadopago" | "cash";

export interface OrderItem {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
}

/**
 * One order per restaurant. A checkout with several restaurants creates
 * several orders that share the same `groupId`.
 * Shared by the customer (/account) and the restaurant portal.
 */
export interface Order {
  /** pedidos.id */
  id: string;
  /** grupo_pedido_id */
  groupId: string;
  restaurantId: number;
  restaurantName: string;
  customerId: string;
  customerName: string;
  /** Front only. */
  customerPhone?: string;
  /** direccion_entrega (street, apartment and zone). */
  address: string;
  /** fecha_pedido (ISO). */
  createdAt: string;
  /** estado_pedido */
  status: OrderStatus;
  /** productos */
  items: OrderItem[];
  /** total_pedido: products only, without the delivery fee (like the backend). */
  total: number;
  transport: TransportType;
  /** entrega.co2_ahorrado_kg (0 when cancelled). */
  co2SavedKg: number;
  /** cantidad_total_envases */
  packagesCount: number;
  /** Front only: one fee per restaurant, by transport. */
  deliveryFee?: number;
  /** Front only. */
  paymentMethod?: PaymentMethod;
  /** Front only. */
  notes?: string;
}
