import { API_URL, USE_MOCKS } from "@/shared/config/env";
import { groupCartLines } from "@/shared/lib/cart";
import type { DeliveryZone } from "@/shared/lib/delivery";
import {
  buildOrder,
  newGroupId,
  nextOrderIds,
} from "@/shared/lib/orderFactory";
import { useOrdersStore } from "@/shared/stores";
import type { CartLine } from "@/shared/types/cart";
import type { PaymentMethod, TransportType } from "@/shared/types/order";
import type { SessionUser } from "@/shared/types/session";

export type PlaceOrderInput = {
  customer: SessionUser;
  lines: CartLine[];
  /** Street, number and apartment. */
  street: string;
  zone: DeliveryZone;
  phone?: string;
  transport: TransportType;
  paymentMethod: PaymentMethod;
  notes?: string;
};

export type PlaceOrderResult =
  | { success: true; groupId: string }
  | { success: false; error: string };

export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const groups = groupCartLines(input.lines);
  if (groups.length === 0)
    return { success: false, error: "Tu carrito está vacío" };

  if (USE_MOCKS) {
    const { orders, addOrders } = useOrdersStore.getState();
    const ids = nextOrderIds(orders, groups.length);
    const groupId = newGroupId();
    const createdAt = new Date().toISOString();
    addOrders(
      groups.map((group, index) =>
        buildOrder({
          id: ids[index],
          groupId,
          restaurantId: group.restaurantId,
          restaurantName: group.restaurantName,
          customer: {
            id: input.customer.id,
            name: input.customer.name,
            phone: input.phone,
          },
          street: input.street,
          zone: input.zone,
          transport: input.transport,
          lines: group.lines,
          createdAt,
          paymentMethod: input.paymentMethod,
          notes: input.notes,
        }),
      ),
    );
    return { success: true, groupId };
  }

  try {
    const response = await fetch(`${API_URL}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        direccion_entrega: `${input.street}, ${input.zone}`,
        tipo_transporte: input.transport,
        pedidos: groups.map((group) => ({
          restaurante_id: group.restaurantId,
          productos: group.lines.map((line) => ({
            producto_id: line.productId,
            cantidad: line.quantity,
          })),
        })),
      }),
    });
    const json = await response.json().catch(() => null);
    if (!response.ok)
      return {
        success: false,
        error: json?.message ?? "No pudimos confirmar tu pedido",
      };
    // TODO: confirm the field name of the purchase id in `compra` with the backend.
    const groupId = json?.compra?.grupo_pedido_id ?? json?.compra?.id;
    return groupId
      ? { success: true, groupId: String(groupId) }
      : { success: false, error: "No pudimos confirmar tu pedido" };
  } catch {
    return { success: false, error: "Error de conexión con el servidor" };
  }
}
