import type { CartLine } from "@/shared/types/cart";
import type { PaymentMethod, TransportType } from "@/shared/types/order";

type TransportOption = {
  value: TransportType;
  label: string;
  description: string;
};

/** How each transport is shown. The fee comes from `GET /transports`. */
export const transportOptions: Record<TransportType, TransportOption> = {
  bicicleta: {
    value: "bicicleta",
    label: "Bicicleta",
    description: "20–35 min · cero emisiones",
  },
  moto_electrica: {
    value: "moto_electrica",
    label: "Moto eléctrica",
    description: "20–30 min · cero emisiones directas",
  },
  auto_electrico: {
    value: "auto_electrico",
    label: "Auto eléctrico",
    description: "25–40 min · ideal para pedidos grandes",
  },
};

export const transportList = Object.values(transportOptions);

export const paymentOptions: Record<
  PaymentMethod,
  { label: string; description: string }
> = {
  card: {
    label: "Tarjeta de crédito o débito",
    description: "Visa · Mastercard · Amex",
  },
  mercadopago: {
    label: "Mercado Pago",
    description: "Pagá con tu cuenta o saldo",
  },
  cash: { label: "Efectivo al recibir", description: "Pagale al repartidor" },
};

/** Each unit of a product with packaging counts as one package. */
export const countPackages = (
  lines: Pick<CartLine, "quantity" | "packagingType">[],
) =>
  lines.reduce(
    (sum, line) => sum + (line.packagingType ? line.quantity : 0),
    0,
  );

export const linesSubtotal = (
  lines: { quantity: number; unitPrice: number }[],
) => lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);

export function formatCo2(kg: number) {
  if (kg < 1) return `${Math.round(kg * 1000).toLocaleString("es-AR")} g`;
  return `${kg.toLocaleString("es-AR", { maximumFractionDigits: 1 })} kg`;
}
