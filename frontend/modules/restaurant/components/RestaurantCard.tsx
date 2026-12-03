import Link from "next/link";
import { restaurantDetailRoute } from "@/shared/config/routes";
import { isOpenNow } from "@/shared/lib/openingHours";
import { IconArrowRight, IconClock } from "@/shared/ui/icons";
import type { Restaurant } from "../types";
import { cuisineLabel } from "../lib/filters";
import { sustainabilityBadges } from "./SustainabilityBadges";

export const restaurantCardSurface =
  "flex h-full flex-col overflow-hidden rounded-[18px] border border-line-soft/60 bg-white shadow-[0_6px_20px_rgba(35,58,41,0.06)]";

export function RestaurantCard({
  id,
  imageUrl,
  name,
  openingTime,
  closingTime,
  metadata,
}: Restaurant) {
  const hasImage = Boolean(imageUrl) && imageUrl !== "none";
  const isOpen = isOpenNow(openingTime, closingTime);
  const hasCo2 =
    metadata.co2Saved !== "" && Number.isFinite(Number(metadata.co2Saved));
  const SustainabilityBadge =
    sustainabilityBadges[metadata.sustainabilityBadge];

  return (
    <article
      className={`${restaurantCardSurface} relative transition-shadow duration-200 hover:shadow-[0_16px_34px_rgba(35,58,41,0.11)] has-focus-visible:shadow-focus`}
    >
      <div
        aria-hidden="true"
        className={`flex h-48 items-end bg-sage bg-cover bg-center p-4 ${isOpen ? "" : "opacity-70 saturate-50"}`}
        style={{
          backgroundImage: hasImage
            ? `url('${imageUrl}')`
            : "linear-gradient(135deg, var(--color-eco-100), var(--color-olive-cream))",
        }}
      >
        {!hasImage && (
          <span className="font-display text-[34px] leading-none font-bold text-eco-700">
            {name.charAt(0)}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-title-3 text-forest">
          <Link
            href={restaurantDetailRoute(id)}
            className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-[18px] after:content-['']"
          >
            {name}
            <span className="sr-only">
              {isOpen ? ": ver menú" : ": ver menú (cerrado ahora)"}
            </span>
          </Link>
        </h3>
        <p className="mt-0.5 text-body-small text-ink-3">
          {cuisineLabel(metadata.cuisine)} ·{" "}
          {metadata.rating > 0
            ? `★ ${metadata.rating.toLocaleString("es-AR")}`
            : "Nuevo"}
        </p>

        <p
          className={`mt-3 inline-flex items-center gap-1.5 text-body-small ${isOpen ? "text-ink-2" : "font-semibold text-warn-fg"}`}
        >
          <IconClock size={16} />
          {isOpen
            ? `Abierto · cierra a las ${closingTime}`
            : `Cerrado · abre a las ${openingTime}`}
        </p>

        {SustainabilityBadge && (
          <div className="mt-3 flex flex-wrap gap-2">
            <SustainabilityBadge />
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-line-soft/60 pt-4">
            {hasCo2 ? (
              <span className="rounded-md bg-mint-pale px-2.5 py-1.5 text-footer whitespace-nowrap text-forest-2">
                −{metadata.co2Saved} g CO₂ / pedido
              </span>
            ) : (
              <span />
            )}
            <span
              aria-hidden="true"
              className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                isOpen
                  ? "bg-terracotta-soft text-terracotta"
                  : "bg-surface-alt text-ink-2"
              }`}
            >
              <IconArrowRight size={16} />
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
