"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { USE_MOCKS } from "@/shared/config/env";
import { routes } from "@/shared/config/routes";
import { RequireSession } from "@/shared/layout/RequireSession";
import { formatCo2, paymentOptions, transportOptions } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import { orderPaidTotal } from "@/shared/lib/orders";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import { useOrdersStore } from "@/shared/stores";
import type { SessionUser } from "@/shared/types/session";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { IconCargoBike, IconCheck, IconCompostBox } from "@/shared/ui/icons";
import { OrderStatusBadge } from "@/shared/ui/OrderStatusBadge";

export function CheckoutConfirmationPage() {
  return (
    <RequireSession roles={["usuario"]}>
      {(user) => (
        // useSearchParams needs a Suspense boundary on prerendered routes.
        <Suspense fallback={null}>
          <Confirmation user={user} />
        </Suspense>
      )}
    </RequireSession>
  );
}

function Confirmation({ user }: { user: SessionUser }) {
  const groupId = useSearchParams().get("group");
  const hydrated = usePersistHydrated(useOrdersStore);
  const allOrders = useOrdersStore((state) => state.orders);
  const orders = useMemo(
    () => allOrders.filter((order) => order.groupId === groupId && order.customerId === user.id),
    [allOrders, groupId, user.id],
  );

  if (!hydrated) return null;

  if (orders.length === 0) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-120 flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-display text-title-2 text-forest">No encontramos este pedido</h1>
        <p className="text-body text-ink-2">
          {USE_MOCKS
            ? "Puede que el enlace sea incorrecto. Tus pedidos están siempre en tu cuenta."
            : "La confirmación todavía no está conectada con el servidor. Revisá tus pedidos en tu cuenta."}
        </p>
        <Link href={routes.account} className={`${buttonStyles.primary} mt-3`}>
          Ir a mi cuenta
        </Link>
      </div>
    );
  }

  const [first] = orders;
  const co2 = orders.reduce((sum, order) => sum + order.co2SavedKg, 0);
  const packages = orders.reduce((sum, order) => sum + order.packagesCount, 0);
  const grandTotal = orders.reduce((sum, order) => sum + orderPaidTotal(order), 0);

  return (
    <div className="mx-auto flex w-full max-w-160 flex-col items-center px-6 py-12 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-eco-700 text-white shadow-md">
        <IconCheck size={32} />
      </span>
      <p className="mt-6 text-footer tracking-[0.08em] text-eco-700 uppercase">Pedido confirmado</p>
      <h1 className="mt-2 font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.15] font-bold text-balance text-forest">
        ¡Gracias por elegirnos y cuidar el medio ambiente!
      </h1>
      <p className="mt-4 text-body text-ink-2">Tu elección suma. Esta compra evita aproximadamente:</p>
      <div className="mt-4 w-full rounded-lg bg-forest px-6 py-6 text-white">
        <strong className="block font-display text-display text-mint">{formatCo2(co2)}</strong>
        <span className="text-body-small text-mint-pale/80">
          de CO₂ con una entrega de bajas emisiones
          {packages > 0 && ` y ${packages} ${packages === 1 ? "envase compostable" : "envases compostables"}`}.
        </span>
      </div>

      <ul className="mt-5 flex flex-wrap justify-center gap-2 text-footer">
        <li className="inline-flex items-center gap-1.5 rounded-pill bg-eco-bg px-3 py-1.5 text-eco-fg">
          <IconCargoBike size={16} /> {transportOptions[first.transport].label}
        </li>
        <li className="inline-flex items-center gap-1.5 rounded-pill bg-teal-bg px-3 py-1.5 text-teal-fg">
          <IconCompostBox size={16} /> Envases compostables
        </li>
      </ul>

      <div className="mt-8 flex w-full flex-col gap-4 text-left">
        {orders.map((order) => (
          <article key={order.id} className="rounded-lg border border-line-soft bg-surface p-5">
            <div className="flex items-start justify-between gap-3 border-b border-line-soft pb-3">
              <div>
                <p className="text-footer text-ink-3">Pedido #{order.id}</p>
                <h2 className="text-title-3 text-forest">{order.restaurantName}</h2>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>
            <ul className="mt-3 grid gap-1.5 text-body-small">
              {order.items.map((item) => (
                <li key={item.productId} className="flex justify-between gap-3">
                  <span>
                    {item.quantity} × {item.name}
                  </span>
                  <span className="text-ink-2">{formatMoney(item.quantity * item.unitPrice)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-3 text-ink-2">
                <span>Envío sustentable</span>
                <span>{formatMoney(order.deliveryFee ?? 0)}</span>
              </li>
            </ul>
            <p className="mt-3 flex justify-between border-t border-line-soft pt-3 font-semibold text-ink">
              <span>Total</span>
              <span>{formatMoney(orderPaidTotal(order))}</span>
            </p>
          </article>
        ))}
      </div>

      {orders.length > 1 && (
        <p className="mt-4 flex w-full justify-between rounded-md bg-sage px-5 py-3 text-body font-semibold text-forest">
          <span>Total de la compra</span>
          <span>{formatMoney(grandTotal)}</span>
        </p>
      )}

      <p className="mt-4 text-body-small text-ink-2">
        Entrega en {first.address}
        {first.paymentMethod && ` · Pago: ${paymentOptions[first.paymentMethod].label}`}
      </p>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link href={routes.account} className={buttonStyles.primary}>
          Ver mi impacto
        </Link>
        <Link href={routes.explore} className={buttonStyles.outline}>
          Seguir explorando
        </Link>
      </div>
      <p className="mt-6 text-footer font-normal text-ink-3">
        Los pagos con tarjeta y Mercado Pago se simulan en esta versión de demostración.
      </p>
    </div>
  );
}
