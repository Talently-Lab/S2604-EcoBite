import type { CartLine } from "@/shared/types/cart";
import type { PaymentMethod, TransportType } from "@/shared/types/order";

export const DELIVERY_ZONES = ["Palermo", "Recoleta", "Belgrano"] as const;
export type DeliveryZone = (typeof DELIVERY_ZONES)[number];

export const isDeliveryZone = (
  zone: string | undefined,
): zone is DeliveryZone => DELIVERY_ZONES.includes(zone as DeliveryZone);

/** Mock: fixed delivery distance per zone, in km. */
export const ZONE_DISTANCE_KM: Record<DeliveryZone, number> = {
  Palermo: 3.4,
  Recoleta: 4.2,
  Belgrano: 5.8,
};

type TransportOption = {
  value: TransportType;
  label: string;
  description: string;
  fee: number;
  referenceFactorKgPerKm: number;
};

export const transportOptions: Record<TransportType, TransportOption> = {
  bicicleta: {
    value: "bicicleta",
    label: "Bicicleta",
    description: "20–35 min · cero emisiones",
    fee: 2200,
    referenceFactorKgPerKm: 0.1169,
  },
  moto_electrica: {
    value: "moto_electrica",
    label: "Moto eléctrica",
    description: "20–30 min · cero emisiones directas",
    fee: 2500,
    referenceFactorKgPerKm: 0.1169,
  },
  auto_electrico: {
    value: "auto_electrico",
    label: "Auto eléctrico",
    description: "25–40 min · ideal para pedidos grandes",
    fee: 2800,
    referenceFactorKgPerKm: 0.16152,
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

/** Mock CO₂ avoided by one delivery: `distanceKm × referenceFactor`, rounded to grams. */
export function estimateCo2SavedKg(
  zone: DeliveryZone,
  transport: TransportType,
) {
  const kg =
    ZONE_DISTANCE_KM[zone] * transportOptions[transport].referenceFactorKgPerKm;
  return Math.round(kg * 1000) / 1000;
}

/** Each unit of a product with packaging counts as one compostable package. */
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
