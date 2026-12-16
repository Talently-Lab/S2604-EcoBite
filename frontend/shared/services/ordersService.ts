import { apiFetch } from "@/shared/lib/api";
import { inactiveRestaurantError } from "@/shared/lib/restaurantAccount";
import type {
  Order,
  OrderStatus,
  PaymentMethod,
  TransportType,
} from "@/shared/types/order";

interface OrderProductApiResponse {
  producto_id: number;
  nombre: string;
  cantidad: number;
  precio_unitario: number | string;
}

/** Raw order of `GET /orders/me` and `GET /orders/restaurant/me`. */
interface OrderApiResponse {
  id: number;
  grupo_pedido_id: number | null;
  restaurante_id: number;
  restaurante_nombre?: string;
  usuario_id?: number;
  cliente_nombre?: string;
  cliente_email?: string | null;
  /** Phone saved in the customer's account. */
  cliente_telefono?: string | null;
  direccion_entrega: string;
  zona_id: number | null;
  telefono_contacto: string | null;
  medio_pago: PaymentMethod;
  notas_entrega: string | null;
  estado_pedido: string;
  subtotal_productos: number | string;
  costo_envio: number | string;
  tipo_transporte: TransportType;
  fecha_pedido: string;
  entrega?: { co2_ahorrado_kg: number | string | null } | null;
  productos: OrderProductApiResponse[];
  cantidad_total_envases?: number;
}

const statusFromApi: Record<string, OrderStatus> = {
  pendiente: "pending",
  "en preparacion": "preparing",
  listo: "ready",
  "en camino": "onTheWay",
  entregado: "delivered",
  cancelado: "cancelled",
};

const statusToApi: Record<OrderStatus, string> = {
  pending: "pendiente",
  preparing: "en preparacion",
  ready: "listo",
  onTheWay: "en camino",
  delivered: "entregado",
  cancelled: "cancelado",
};

type Customer = { id: string; name: string };

function toOrder(data: OrderApiResponse, customer?: Customer): Order {
  return {
    id: String(data.id),
    groupId: String(data.grupo_pedido_id ?? data.id),
    restaurantId: data.restaurante_id,
    restaurantName: data.restaurante_nombre ?? "",
    customerId: customer?.id ?? String(data.usuario_id ?? ""),
    customerName: customer?.name ?? data.cliente_nombre ?? "",
    customerEmail: data.cliente_email ?? undefined,
    customerPhone: data.telefono_contacto ?? data.cliente_telefono ?? undefined,
    address: data.direccion_entrega,
    zoneId: data.zona_id,
    createdAt: data.fecha_pedido,
    status: statusFromApi[data.estado_pedido] ?? "pending",
    items: data.productos.map((product) => ({
      productId: product.producto_id,
      name: product.nombre,
      quantity: product.cantidad,
      unitPrice: Number(product.precio_unitario),
    })),
    total: Number(data.subtotal_productos),
    deliveryFee: Number(data.costo_envio),
    transport: data.tipo_transporte,
    co2SavedKg: Number(data.entrega?.co2_ahorrado_kg) || 0,
    packagesCount: data.cantidad_total_envases ?? 0,
    paymentMethod: data.medio_pago,
    notes: data.notas_entrega ?? undefined,
  };
}

/** Orders of the logged-in customer, newest first. */
export async function getMyOrders(customer: Customer): Promise<Order[]> {
  const data = await apiFetch<{ pedidos: OrderApiResponse[] }>("/orders/me");
  return data.pedidos.map((order) => toOrder(order, customer));
}

/** The customer cancels one of their orders (only pending ones). */
export async function cancelMyOrder(id: string): Promise<void> {
  await apiFetch(`/orders/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
    fallbackError: "No pudimos cancelar el pedido",
  });
}

/** Orders of the logged-in restaurant, newest first. */
export async function getRestaurantOrders(): Promise<Order[]> {
  const data = await apiFetch<{ pedidos: OrderApiResponse[] }>(
    "/orders/restaurant/me",
    { notFoundError: inactiveRestaurantError },
  );
  return data.pedidos.map((order) => toOrder(order));
}

/** The restaurant moves one of its orders to another status (or cancels it). */
export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<void> {
  await apiFetch(`/orders/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { estado_pedido: statusToApi[status] },
    fallbackError: "No pudimos actualizar el pedido",
  });
}
