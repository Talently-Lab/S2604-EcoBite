import type { DeliveryZone } from "@/shared/lib/delivery";

export type DeliveryField = "street" | "zone" | "phone";
export type DeliveryErrors = Partial<Record<DeliveryField, string>>;

/** Delivery data the customer fills in the checkout form. */
export type DeliveryAddress = {
  street: string;
  apartment: string;
  zone: DeliveryZone | "";
  phone: string;
  notes: string;
};

const PHONE_PATTERN = /^\+?[\d\s()-]{8,20}$/;

/** Required street and zone; the phone is optional but must look valid. */
export function validateDeliveryAddress({
  street,
  zone,
  phone,
}: DeliveryAddress): DeliveryErrors {
  const errors: DeliveryErrors = {};
  if (!street.trim()) errors.street = "Ingresá la calle y la altura";
  if (!zone) errors.zone = "Elegí tu barrio";
  if (phone.trim() && !PHONE_PATTERN.test(phone.trim()))
    errors.phone = "Ingresá un teléfono válido";
  return errors;
}
