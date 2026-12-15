import { useId } from "react";
import { formatCo2, transportOptions } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import { formatOrderDate, orderPaidTotal, type OrderGroup } from "@/shared/lib/orders";
import { dashboardButton } from "@/shared/ui/dashboard";
import { IconClock, IconCo2Down, IconEye, IconRestore } from "@/shared/ui/icons";
import { OrderStatusBadge } from "@/shared/ui/OrderStatusBadge";
import { closedReorderMessage } from "../lib/reorderMessages";
import { useReorderBlockedBy } from "../services/accountService";

type OrderGroupCardProps = {
  group: OrderGroup;
  onDetail: () => void;
  onReorder: () => void;
};

/** One purchase: its orders (one per restaurant) with their status. */
export function OrderGroupCard({ group, onDetail, onReorder }: OrderGroupCardProps) {
  const total = group.orders.reduce((sum, order) => sum + orderPaidTotal(order), 0);
  // Cancelled orders don't add impact.
  const co2 = group.orders
    .filter((order) => order.status !== "cancelled")
    .reduce((sum, order) => sum + order.co2SavedKg, 0);
  const [first] = group.orders;
  // Disabled (with the reason) when all its restaurants are closed right now.
  const blockedBy = useReorderBlockedBy(group.orders);
  const closedNoticeId = useId();

  return (
    <article className="rounded-lg border border-line-soft bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft px-4 py-3 sm:px-5">
        <p className="text-body-small text-ink-2">
          <span suppressHydrationWarning className="font-semibold text-ink">
            {formatOrderDate(group.createdAt)}
          </span>
          {" · "}
          {transportOptions[first.transport].label}
          {group.orders.length > 1 && ` · ${group.orders.length} restaurantes`}
        </p>
        <span className="inline-flex items-center gap-1 text-footer text-co2-fg">
          <IconCo2Down size={16} /> {co2 > 0 ? `${formatCo2(co2)} CO₂ evitado` : "Sin impacto (cancelado)"}
        </span>
      </div>

      <ul className="divide-y divide-line-soft">
        {group.orders.map((order) => (
          <li key={order.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink">{order.restaurantName}</p>
              <p className="truncate text-body-small text-ink-3">
                {order.items.map((item) => `${item.quantity} × ${item.name}`).join(", ")}
              </p>
            </div>
            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <OrderStatusBadge status={order.status} />
              <span className="w-24 text-right text-body-small font-semibold text-ink">{formatMoney(orderPaidTotal(order))}</span>
            </div>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3 border-t border-line-soft bg-sage px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex flex-col gap-1">
          <p className="text-body-small text-ink-2">
            Total <strong className="text-ink">{formatMoney(total)}</strong>
          </p>
          {blockedBy.length > 0 && (
            <p
              id={closedNoticeId}
              className="flex items-start gap-1.5 text-footer text-warn-fg"
            >
              <IconClock size={14} className="mt-px shrink-0" />
              {closedReorderMessage(blockedBy)}
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button type="button" className={`${dashboardButton.outline} flex-1 sm:flex-none`} onClick={onDetail}>
            <IconEye size={18} /> Ver detalle
          </button>
          <button
            type="button"
            className={`${dashboardButton.primary} flex-1 sm:flex-none`}
            onClick={onReorder}
            disabled={blockedBy.length > 0}
            aria-describedby={blockedBy.length > 0 ? closedNoticeId : undefined}
          >
            <IconRestore size={18} /> Pedir de nuevo
          </button>
        </div>
      </div>
    </article>
  );
}
