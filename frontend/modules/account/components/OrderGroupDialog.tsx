"use client";

import { formatCo2, paymentOptions, transportOptions } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import { formatOrderDate, orderPaidTotal, type OrderGroup } from "@/shared/lib/orders";
import type { Order } from "@/shared/types/order";
import { Dialog, dashboardButton } from "@/shared/ui/dashboard";
import { OrderStatusBadge } from "@/shared/ui/OrderStatusBadge";

type OrderGroupDialogProps = {
  group: OrderGroup | null;
  onClose: () => void;
  onCancel: (order: Order) => void;
};

export function OrderGroupDialog({ group, onClose, onCancel }: OrderGroupDialogProps) {
  const first = group?.orders[0];

  return (
    <Dialog
      open={group !== null}
      onClose={onClose}
      eyebrow="Detalle de la compra"
      title={group && group.orders.length > 1 ? `${group.orders.length} pedidos` : first ? `Pedido #${first.id}` : ""}
      description={group ? formatOrderDate(group.createdAt) : undefined}
    >
      {group && first && (
        <div className="flex flex-col gap-5 text-body-small">
          {group.orders.map((order) => (
            <section key={order.id} aria-label={`Pedido de ${order.restaurantName}`} className="rounded-md border border-line-soft">
              <div className="flex items-start justify-between gap-3 border-b border-line-soft px-3 py-2.5">
                <div>
                  <p className="font-semibold text-ink">{order.restaurantName}</p>
                  <p className="text-footer font-normal text-ink-3">Pedido #{order.id}</p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <ul className="divide-y divide-line-soft">
                {order.items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-3 px-3 py-2">
                    <span>
                      <span className="font-semibold text-ink">{item.quantity}×</span> {item.name}
                    </span>
                    <span className="whitespace-nowrap text-ink-2">{formatMoney(item.quantity * item.unitPrice)}</span>
                  </li>
                ))}
                <li className="flex justify-between gap-3 px-3 py-2 text-ink-2">
                  <span>Envío ({transportOptions[order.transport].label.toLowerCase()})</span>
                  <span>{formatMoney(order.deliveryFee ?? 0)}</span>
                </li>
                <li className="flex justify-between gap-3 bg-sage px-3 py-2 font-semibold">
                  <span>Total</span>
                  <span>{formatMoney(orderPaidTotal(order))}</span>
                </li>
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                <span className="text-footer font-normal text-ink-3">
                  {order.status === "cancelled"
                    ? "Pedido cancelado: no suma impacto."
                    : `${formatCo2(order.co2SavedKg)} de CO₂ evitado · ${order.packagesCount} ${order.packagesCount === 1 ? "envase" : "envases"}`}
                </span>
                {order.status === "pending" && (
                  <button type="button" className={`${dashboardButton.outline} h-9`} onClick={() => onCancel(order)}>
                    Cancelar pedido
                  </button>
                )}
              </div>
            </section>
          ))}

          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-footer text-ink-3">Dirección</dt>
              <dd className="mt-0.5 text-ink">{first.address}</dd>
            </div>
            {first.paymentMethod && (
              <div>
                <dt className="text-footer text-ink-3">Pago</dt>
                <dd className="mt-0.5 text-ink">{paymentOptions[first.paymentMethod].label}</dd>
              </div>
            )}
          </dl>
          {first.notes && (
            <p className="rounded-md bg-amber-soft px-3 py-2.5 text-warn-fg">
              <span className="font-semibold">Indicaciones: </span>
              {first.notes}
            </p>
          )}
        </div>
      )}
    </Dialog>
  );
}
