"use client";

import { paymentOptions, transportOptions } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import { formatOrderDate } from "@/shared/lib/orders";
import type { Order } from "@/shared/types/order";
import { Dialog, dashboardButton } from "@/shared/ui/dashboard";
import { OrderStatusBadge } from "@/shared/ui/OrderStatusBadge";
import { getNextStatus, nextStepLabels } from "../lib/orders";

type OrderDetailDialogProps = {
  order: Order | null;
  onClose: () => void;
  onAdvance: (order: Order) => void;
  onCancel: (order: Order) => void;
};

export function OrderDetailDialog({
  order,
  onClose,
  onAdvance,
  onCancel,
}: OrderDetailDialogProps) {
  const nextStatus = order ? getNextStatus(order.status) : null;
  const isClosed =
    !order || order.status === "delivered" || order.status === "cancelled";

  return (
    <Dialog
      open={order !== null}
      onClose={onClose}
      eyebrow="Detalle del pedido"
      title={order ? `#${order.id}` : ""}
      description={order ? formatOrderDate(order.createdAt) : undefined}
      footer={
        order && !isClosed ? (
          <>
            <button
              type="button"
              className={dashboardButton.outline}
              onClick={() => onCancel(order)}
            >
              Cancelar pedido
            </button>
            {nextStatus && (
              <button
                type="button"
                className={dashboardButton.primary}
                onClick={() => onAdvance(order)}
              >
                {nextStepLabels[order.status]}
              </button>
            )}
          </>
        ) : undefined
      }
    >
      {order && (
        <div className="flex flex-col gap-5 text-body-small">
          <div className="flex items-center justify-between gap-3">
            <span className="text-ink-2">Estado</span>
            <OrderStatusBadge status={order.status} />
          </div>

          <section aria-label="Productos">
            <ul className="divide-y divide-line-soft rounded-md border border-line-soft">
              {order.items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-3 px-3 py-2.5"
                >
                  <span>
                    <span className="font-semibold text-ink">
                      {item.quantity}×
                    </span>{" "}
                    {item.name}
                  </span>
                  <span className="whitespace-nowrap text-ink-2">
                    {formatMoney(item.quantity * item.unitPrice)}
                  </span>
                </li>
              ))}
              <li className="flex items-center justify-between gap-3 bg-sage px-3 py-2.5 font-semibold">
                <span>Total productos</span>
                <span>{formatMoney(order.total)}</span>
              </li>
            </ul>
          </section>

          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-footer text-ink-3">Cliente</dt>
              <dd className="mt-0.5 text-ink">{order.customerName}</dd>
            </div>
            <div>
              <dt className="text-footer text-ink-3">Teléfono</dt>
              <dd className="mt-0.5 text-ink">
                {order.customerPhone ?? "No informado"}
              </dd>
            </div>
            <div>
              <dt className="text-footer text-ink-3">Entrega</dt>
              <dd className="mt-0.5 text-ink">
                {transportOptions[order.transport].label}
              </dd>
            </div>
            <div>
              <dt className="text-footer text-ink-3">Dirección</dt>
              <dd className="mt-0.5 text-ink">{order.address}</dd>
            </div>
            {order.paymentMethod && (
              <div>
                <dt className="text-footer text-ink-3">Pago</dt>
                <dd className="mt-0.5 text-ink">
                  {paymentOptions[order.paymentMethod].label}
                </dd>
              </div>
            )}
          </dl>

          {order.notes && (
            <p className="rounded-md bg-amber-soft px-3 py-2.5 text-warn-fg">
              <span className="font-semibold">Nota: </span>
              {order.notes}
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
}
