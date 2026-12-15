import { orderStatusLabels } from "@/shared/lib/orders";
import type { OrderStatus } from "@/shared/types/order";

const badge = "font-sans text-footer rounded-pill inline-flex whitespace-nowrap items-center pl-2 pr-2.5 py-1 gap-1.5";

const statusClasses: Record<OrderStatus, string> = {
  pending: "bg-warn-bg text-warn-fg",
  preparing: "bg-co2-bg text-co2-fg",
  ready: "bg-teal-bg text-teal-fg",
  onTheWay: "bg-mint-pale text-forest",
  delivered: "bg-eco-700 text-white",
  cancelled: "bg-danger-bg text-danger",
};

export function OrderStatusBadge({ id, status }: { id?: string; status: OrderStatus }) {
  return (
    <span id={id} className={`${badge} ${statusClasses[status]}`}>
      {orderStatusLabels[status]}
    </span>
  );
}
