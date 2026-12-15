"use client";

import { useId, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { checkoutConfirmationRoute, routes } from "@/shared/config/routes";
import { RequireSession } from "@/shared/layout/RequireSession";
import { groupCartLines, type CartGroup } from "@/shared/lib/cart";
import { isDeliveryZone } from "@/shared/lib/delivery";
import {
  closedUntil,
  isRemovalIssue,
  useUnavailableLines,
  type LineIssues,
} from "@/shared/lib/useUnavailableLines";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import { saveProfile } from "@/shared/services/sessionService";
import { useCartStore } from "@/shared/stores";
import type { PaymentMethod, TransportType } from "@/shared/types/order";
import type { SessionUser } from "@/shared/types/session";
import { CheckoutEmptyState } from "../components/CheckoutEmptyState";
import { CheckoutPanel } from "../components/CheckoutPanel";
import { CheckoutSummary } from "../components/CheckoutSummary";
import { DeliveryAddressFields } from "../components/DeliveryAddressFields";
import { PaymentOptions } from "../components/PaymentOptions";
import { TransportOptions } from "../components/TransportOptions";
import {
  validateDeliveryAddress,
  type DeliveryAddress,
  type DeliveryErrors,
} from "../lib/checkoutValidation";
import { placeOrder } from "../services/checkoutService";

export function CheckoutPage() {
  return <RequireSession roles={["usuario"]}>{(user) => <Checkout user={user} />}</RequireSession>;
}

function Checkout({ user }: { user: SessionUser }) {
  const router = useRouter();
  const formId = useId();
  const cartHydrated = usePersistHydrated(useCartStore);
  const lines = useCartStore((state) => state.lines);
  const clearCart = useCartStore((state) => state.clear);
  const openCart = useCartStore((state) => state.open);
  const issues = useUnavailableLines(lines);

  const [address, setAddress] = useState<DeliveryAddress>(() => ({
    street: user.address ?? "",
    apartment: "",
    zone: isDeliveryZone(user.zone) ? user.zone : "",
    phone: user.phone ?? "",
    notes: "",
  }));
  const [transport, setTransport] = useState<TransportType>("bicicleta");
  const [payment, setPayment] = useState<PaymentMethod>("card");
  const [errors, setErrors] = useState<DeliveryErrors>({});
  const [submitError, setSubmitError] = useState("");
  // Availability errors are derived from the cart: they go away when the
  // customer removes the flagged products (or the restaurant opens).
  const [triedSubmit, setTriedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedGroupId, setPlacedGroupId] = useState<string | null>(null);

  const groups = useMemo(() => groupCartLines(lines), [lines]);
  const availabilityError = availabilityMessage(groups, issues);

  function updateAddress<K extends keyof DeliveryAddress>(
    field: K,
    value: DeliveryAddress[K],
  ) {
    setAddress((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");
    setTriedSubmit(true);
    const nextErrors = validateDeliveryAddress(address);
    setErrors(nextErrors);

    const { street, apartment, zone, phone, notes } = address;
    if (Object.keys(nextErrors).length > 0 || !zone || availabilityError)
      return;

    const fullStreet = apartment.trim()
      ? `${street.trim()}, ${apartment.trim()}`
      : street.trim();
    setIsSubmitting(true);
    const result = await placeOrder({
      customer: user,
      lines,
      street: fullStreet,
      zone,
      phone: phone.trim() || undefined,
      transport,
      paymentMethod: payment,
      notes: notes.trim() || undefined,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setSubmitError(result.error);
      return;
    }

    await saveProfile({
      name: user.name,
      email: user.email,
      phone: phone.trim() || user.phone,
      address: user.address || fullStreet,
      zone: user.address ? user.zone : zone,
    });
    setPlacedGroupId(result.groupId);
    router.replace(checkoutConfirmationRoute(result.groupId));
    clearCart();
  }

  if (placedGroupId) {
    return (
      <p
        role="status"
        className="flex min-h-[60vh] items-center justify-center text-body text-ink-2"
      >
        Confirmando tu pedido…
      </p>
    );
  }

  if (!cartHydrated) return null;

  if (lines.length === 0) return <CheckoutEmptyState />;

  return (
    <div className="mx-auto grid w-full max-w-295 gap-8 px-6 py-8 lg:grid-cols-[1fr_380px] lg:items-start">
      <div>
        <Link
          href={routes.explore}
          className="text-body-small font-semibold text-forest-2 hover:text-terracotta"
        >
          ← Seguir explorando
        </Link>
        <p className="mt-6 text-footer tracking-[0.08em] text-eco-700 uppercase">
          Estás a un paso
        </p>
        <h1 className="mt-1 font-display text-title-1 text-forest">
          Finalizá tu pedido
        </h1>
        <p className="mt-1 text-body-small text-ink-2">
          Completá tus datos y elegí cómo querés recibirlo.
        </p>

        <form
          id={formId}
          noValidate
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col gap-5"
        >
          <CheckoutPanel
            step={1}
            title="¿A dónde lo llevamos?"
            description={`Pedido a nombre de ${user.name}.`}
          >
            <DeliveryAddressFields
              idPrefix={formId}
              value={address}
              errors={errors}
              onChange={updateAddress}
            />
          </CheckoutPanel>

          <CheckoutPanel
            step={2}
            title="Elegí tu entrega"
            description={
              groups.length > 1
                ? `Se cobra un envío por restaurante: tu pedido tiene ${groups.length}.`
                : "Todas las opciones son de bajas emisiones."
            }
          >
            <TransportOptions value={transport} onChange={setTransport} />
          </CheckoutPanel>

          <CheckoutPanel
            step={3}
            title="¿Cómo querés pagar?"
            description="Elegí tu medio de pago preferido."
          >
            <PaymentOptions value={payment} onChange={setPayment} />
          </CheckoutPanel>
        </form>
      </div>

      <CheckoutSummary
        formId={formId}
        lines={lines}
        groups={groups}
        issues={issues}
        transport={transport}
        zone={address.zone}
        submitError={(triedSubmit && availabilityError) || submitError}
        isSubmitting={isSubmitting}
        onEdit={openCart}
      />
    </div>
  );
}

/**
 * Why the order can't be confirmed yet, or "" if it can. Removed or sold-out
 * products must be taken out; closed restaurants block the order until they open.
 */
function availabilityMessage(groups: CartGroup[], issues: LineIssues): string {
  if (issues.size === 0) return "";
  const messages: string[] = [];
  if ([...issues.values()].some(isRemovalIssue))
    messages.push("Quitá del carrito los productos que ya no están disponibles.");

  const closed = groups.flatMap((group) => {
    const opensAt = closedUntil(group.lines, issues);
    return opensAt ? [{ name: group.restaurantName, opensAt }] : [];
  });
  if (closed.length === 1)
    messages.push(
      `${closed[0].name} está cerrado ahora. Quitá sus productos o volvé cuando abra, a las ${closed[0].opensAt}.`,
    );
  else if (closed.length > 1)
    messages.push(
      "Algunos locales de tu pedido están cerrados. Quitá sus productos o volvé cuando abran.",
    );

  return messages.join(" ");
}
