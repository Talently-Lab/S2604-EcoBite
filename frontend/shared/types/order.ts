/**
 * Front ↔ backend (`estado_pedido`): pending/pendiente, preparing/en preparacion,
 * ready/listo, onTheWay/en camino, delivered/entregado, cancelled/cancelado.
 */
export type OrderStatus =
  | "pending"
  | "preparing"
  | "ready"
  | "onTheWay"
  | "delivered"
  | "cancelled";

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
  /** cliente_email (only in the restaurant's orders). */
  customerEmail?: string;
  /** telefono_contacto, or the phone of the customer's account. */
  customerPhone?: string;
  /** direccion_entrega (street, apartment and zone). */
  address: string;
  /** zona_id (`null` in orders created before zones existed). */
  zoneId: number | null;
  /** fecha_pedido (ISO). */
  createdAt: string;
  /** estado_pedido */
  status: OrderStatus;
  /** productos */
  items: OrderItem[];
  /** subtotal_productos: products only, without the delivery fee. */
  total: number;
  /** costo_envio: one fee per restaurant, by transport. */
  deliveryFee: number;
  transport: TransportType;
  /** entrega.co2_ahorrado_kg */
  co2SavedKg: number;
  /** cantidad_total_envases (0 when the backend doesn't send it). */
  packagesCount: number;
  /** medio_pago */
  paymentMethod: PaymentMethod;
  /** notas_entrega */
  notes?: string;
}
