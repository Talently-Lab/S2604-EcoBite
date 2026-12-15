import { apiErrorMessage, apiFetch } from "@/shared/lib/api";
import { groupCartLines } from "@/shared/lib/cart";
import { useRemoteData, type RemoteData } from "@/shared/lib/useRemoteData";
import type { CartLine } from "@/shared/types/cart";
import type { PaymentMethod, TransportType } from "@/shared/types/order";
import type { Zone } from "@/shared/types/zone";

/** Raw response of `GET /transports`. */
interface TransportsApiResponse {
  transportes: { tipo_transporte: TransportType; costo_envio: number | string }[];
}

export type TransportFees = Partial<Record<TransportType, number>>;

async function getTransportFees(): Promise<TransportFees> {
  const data = await apiFetch<TransportsApiResponse>("/transports");
  return Object.fromEntries(
    data.transportes.map((item) => [
      item.tipo_transporte,
      Number(item.costo_envio),
    ]),
  );
}

/** Delivery fee per restaurant of each active transport. */
export function useTransportFees(): RemoteData<TransportFees> {
  return useRemoteData(getTransportFees, "transports");
}

export type PlaceOrderInput = {
  lines: CartLine[];
  /** Street, number and apartment. */
  street: string;
  zone: Zone;
  phone?: string;
  transport: TransportType;
  paymentMethod: PaymentMethod;
  notes?: string;
};

export type PlaceOrderResult =
  | { success: true; groupId: string }
  | { success: false; error: string };

interface PlaceOrderApiResponse {
  compra: { grupo_pedido_id: number };
}

/**
 * Creates one order per restaurant of the cart (`POST /orders`). The backend
 * checks that restaurants are open and products active, and calculates the
 * delivery fee and the CO₂.
 */
export async function placeOrder(
  input: PlaceOrderInput,
): Promise<PlaceOrderResult> {
  const groups = groupCartLines(input.lines);
  if (groups.length === 0)
    return { success: false, error: "Tu carrito está vacío" };

  try {
    const data = await apiFetch<PlaceOrderApiResponse>("/orders", {
      method: "POST",
      fallbackError: "No pudimos confirmar tu pedido",
      body: {
        // The zone goes in `zona_id`: the backend looks up only this text on
        // the map, and a zone name appended to it can make it fail.
        direccion_entrega: input.street,
        zona_id: input.zone.id,
        tipo_transporte: input.transport,
        medio_pago: input.paymentMethod,
        telefono_contacto: input.phone,
        notas_entrega: input.notes,
        pedidos: groups.map((group) => ({
          restaurante_id: group.restaurantId,
          productos: group.lines.map((line) => ({
            producto_id: line.productId,
            cantidad: line.quantity,
          })),
        })),
      },
    });
    return { success: true, groupId: String(data.compra.grupo_pedido_id) };
  } catch (error) {
    return { success: false, error: apiErrorMessage(error) };
  }
}
