import type { CartGroup } from "@/shared/lib/cart";
import { linesSubtotal, transportOptions } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import {
  closedIssue,
  closedLabel,
  isRemovalIssue,
  UNAVAILABLE_LINE_LABEL,
  type LineIssues,
} from "@/shared/lib/useUnavailableLines";
import type { TransportType } from "@/shared/types/order";
import { IconClock } from "@/shared/ui/icons";

type RestaurantSummaryGroupProps = {
  group: CartGroup;
  transport: TransportType;
  /** Delivery fee of the transport, `null` while it loads. */
  fee: number | null;
  issues: LineIssues;
};

export function RestaurantSummaryGroup({
  group,
  transport,
  fee,
  issues,
}: RestaurantSummaryGroupProps) {
  const option = transportOptions[transport];
  const closed = closedIssue(group.lines, issues);

  return (
    <section
      aria-label={group.restaurantName}
      className={`rounded-md border ${closed ? "border-amber/40" : "border-line-soft"}`}
    >
      <h3 className="border-b border-line-soft bg-sage px-3 py-2 text-label text-forest">
        {group.restaurantName}
      </h3>
      {closed && (
        <p className="flex items-center gap-1.5 border-b border-amber/40 bg-amber-soft px-3 py-1.5 text-footer text-warn-fg">
          <IconClock size={14} className="shrink-0" />
          {closedLabel(closed.opensAt)}
        </p>
      )}
      <ul className="divide-y divide-line-soft text-body-small">
        {group.lines.map((line) => {
          const isUnavailable = isRemovalIssue(issues.get(line.productId));
          return (
            <li
              key={line.productId}
              className="flex justify-between gap-3 px-3 py-2"
            >
              <span className={isUnavailable ? "text-danger" : "text-ink"}>
                {line.quantity} × {line.name}
                {isUnavailable && (
                  <span className="block text-footer">
                    {UNAVAILABLE_LINE_LABEL}
                  </span>
                )}
              </span>
              <span className="whitespace-nowrap text-ink-2">
                {formatMoney(line.unitPrice * line.quantity)}
              </span>
            </li>
          );
        })}
      </ul>
      <dl className="grid gap-1 border-t border-line-soft px-3 py-2 text-footer font-normal text-ink-2">
        <div className="flex justify-between">
          <dt>Subtotal</dt>
          <dd>{formatMoney(linesSubtotal(group.lines))}</dd>
        </div>
        <div className="flex justify-between">
          <dt>Envío ({option.label.toLowerCase()})</dt>
          <dd>{fee === null ? "—" : formatMoney(fee)}</dd>
        </div>
      </dl>
    </section>
  );
}
