import Link from "next/link";
import { legalSections } from "@/shared/config/routes";
import type { CartGroup } from "@/shared/lib/cart";
import { countPackages, linesSubtotal } from "@/shared/lib/delivery";
import { formatMoney } from "@/shared/lib/format";
import type { LineIssues } from "@/shared/lib/useUnavailableLines";
import type { CartLine } from "@/shared/types/cart";
import type { TransportType } from "@/shared/types/order";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { IconCo2Down, IconLeaf } from "@/shared/ui/icons";
import type { TransportFees } from "../services/checkoutService";
import { RestaurantSummaryGroup } from "./RestaurantSummaryGroup";

type CheckoutSummaryProps = {
  formId: string;
  lines: CartLine[];
  groups: CartGroup[];
  issues: LineIssues;
  transport: TransportType;
  /** `null` while the fees load. */
  fees: TransportFees | null;
  submitError: string;
  isSubmitting: boolean;
  onEdit: () => void;
};

export function CheckoutSummary({
  formId,
  lines,
  groups,
  issues,
  transport,
  fees,
  submitError,
  isSubmitting,
  onEdit,
}: CheckoutSummaryProps) {
  const fee = fees?.[transport] ?? null;
  const subtotal = linesSubtotal(lines);
  const deliveryTotal = fee === null ? null : fee * groups.length;
  const total = subtotal + (deliveryTotal ?? 0);
  const packages = countPackages(lines);

  return (
    <aside className="lg:sticky lg:top-24">
      <article className="rounded-lg border border-line-soft bg-surface p-5 shadow-sm sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
              Tu pedido
            </p>
            <h2 className="text-title-3 text-forest">Resumen</h2>
          </div>
          <button
            type="button"
            onClick={onEdit}
            className="text-label text-terracotta hover:text-terracotta-700"
          >
            Editar
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {groups.map((group) => (
            <RestaurantSummaryGroup
              key={group.restaurantId}
              group={group}
              transport={transport}
              fee={fee}
              issues={issues}
            />
          ))}
        </div>

        <dl className="mt-4 grid gap-1.5 text-body-small text-ink-2">
          <div className="flex justify-between">
            <dt>Productos</dt>
            <dd>{formatMoney(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>
              Envíos sustentables
              {groups.length > 1 ? ` (${groups.length})` : ""}
            </dt>
            <dd>
              {deliveryTotal === null ? "—" : formatMoney(deliveryTotal)}
            </dd>
          </div>
          <div className="mt-1 flex justify-between border-t border-line-soft pt-2 text-ink">
            <dt className="font-semibold">Total</dt>
            <dd className="font-display text-title-3">{formatMoney(total)}</dd>
          </div>
        </dl>

        <div className="mt-4 flex gap-3 rounded-md bg-mint-pale px-4 py-3 text-body-small text-forest">
          <IconCo2Down size={22} className="shrink-0 text-eco-700" />
          <p>
            Al confirmar calculamos el CO₂ que evitás según la distancia de la
            entrega
            {packages > 0 && (
              <>
                . Este pedido suma{" "}
                <strong>
                  {packages}{" "}
                  {packages === 1 ? "envase sustentable" : "envases sustentables"}
                </strong>
              </>
            )}
            .
          </p>
        </div>

        {submitError && (
          <p
            role="alert"
            className="mt-4 rounded-md bg-danger-bg px-3 py-2 text-body-small text-danger"
          >
            {submitError}
          </p>
        )}

        <button
          type="submit"
          form={formId}
          disabled={isSubmitting || fee === null}
          className={`${buttonStyles.primary} mt-4 w-full disabled:cursor-not-allowed disabled:opacity-60`}
        >
          <IconLeaf size={18} />
          {isSubmitting
            ? "Confirmando…"
            : `Confirmar pedido · ${formatMoney(total)}`}
        </button>
        <p className="mt-2 text-center text-footer font-normal text-ink-3">
          Al confirmar, aceptás nuestros{" "}
          <Link
            href={legalSections.orders}
            target="_blank"
            className="underline underline-offset-2 hover:text-forest"
          >
            términos de compra
          </Link>
          .
        </p>
      </article>
    </aside>
  );
}
