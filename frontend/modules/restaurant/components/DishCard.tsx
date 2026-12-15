import { useState } from "react";
import { formatMoney } from "@/shared/lib/format";
import { packagingLabels } from "@/shared/lib/packaging";
import type { MenuDish } from "@/shared/types/dish";
import { IconCompostBox, IconPlus } from "@/shared/ui/icons";

type DishCardProps = {
  dish: MenuDish;
  /** False while the restaurant is closed. */
  canOrder: boolean;
  disabledReasonId?: string;
  onAdd: (dish: MenuDish) => void;
};

export function DishCard({
  dish,
  canOrder,
  disabledReasonId,
  onAdd,
}: DishCardProps) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line-soft bg-surface shadow-sm transition-shadow hover:shadow-md">
      {/* Remounts when the URL changes, so a new photo gets a fresh try. */}
      <DishPhoto key={dish.imageUrl} name={dish.name} imageUrl={dish.imageUrl} />

      <div className="flex flex-1 flex-col gap-2 p-4">
        {dish.category && (
          <span className="w-fit rounded-pill bg-sage px-2.5 py-1 text-footer text-forest-2">
            {dish.category}
          </span>
        )}
        <h3 className="text-title-3 text-forest">{dish.name}</h3>
        {dish.description && (
          <p className="text-body-small text-ink-2">{dish.description}</p>
        )}
        <p className="mt-auto inline-flex items-center gap-1.5 pt-1 text-footer text-eco-fg">
          <IconCompostBox size={16} />
          {dish.packagingType
            ? packagingLabels[dish.packagingType]
            : "Sin envase"}
        </p>
        <div className="mt-2 flex items-center justify-between gap-3 border-t border-line-soft pt-3">
          <strong className="font-display text-title-3 text-ink">
            {formatMoney(dish.price)}
          </strong>
          <button
            type="button"
            onClick={() => onAdd(dish)}
            disabled={!canOrder}
            aria-label={`Agregar ${dish.name} al pedido`}
            aria-describedby={canOrder ? undefined : disabledReasonId}
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-terracotta px-4 text-body-small font-semibold text-white transition-colors hover:bg-terracotta-700 active:bg-terracotta-800 focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-line-soft disabled:text-disabled"
          >
            <IconPlus size={18} />
            Agregar
          </button>
        </div>
      </div>
    </article>
  );
}

/**
 * Dish photo. Falls back to the dish initial over a gradient when there's no
 * photo or it fails to load (broken URL, offline).
 */
function DishPhoto({ name, imageUrl }: { name: string; imageUrl: string }) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <div
        className="flex h-44 items-end p-3"
        style={{
          backgroundImage:
            "linear-gradient(135deg, var(--color-eco-100), var(--color-olive-cream))",
        }}
      >
        <span
          aria-hidden="true"
          className="font-display text-[34px] leading-none font-bold text-eco-700"
        >
          {name.charAt(0)}
        </span>
      </div>
    );
  }

  return (
    // A plain <img>: dish photos are any URL the restaurant loads, so next/image
    // can't list their hosts in `images.remotePatterns`.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imageUrl}
      alt={name}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="h-44 w-full bg-eco-100 object-cover"
    />
  );
}
