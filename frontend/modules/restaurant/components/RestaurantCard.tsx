import Link from "next/link";
import { restaurantDetailRoute } from "@/shared/config/routes";
import { formatKg } from "@/shared/lib/format";
import { hoursOn, isScheduleOpen } from "@/shared/lib/openingHours";
import type { Restaurant } from "@/shared/types/restaurant";
import { IconArrowRight, IconClock } from "@/shared/ui/icons";
import { sustainabilityBadges } from "./SustainabilityBadges";

export const restaurantCardSurface =
  "flex h-full flex-col overflow-hidden rounded-[18px] border border-line-soft/60 bg-white shadow-[0_6px_20px_rgba(35,58,41,0.06)]";

function openingLabel(restaurant: Restaurant, isOpen: boolean) {
  const hours = hoursOn(restaurant.schedule, new Date());
  if (!hours) return "Cerrado · sin horario para hoy";
  return isOpen
    ? `Abierto · cierra a las ${hours.closingTime}`
    : `Cerrado · abre a las ${hours.openingTime}`;
}

export function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const { id, imageUrl, name, cuisine, co2SavedKg, sustainabilityBadge } =
    restaurant;
  const hasImage = Boolean(imageUrl);
  const isOpen = isScheduleOpen(restaurant.schedule);
  const SustainabilityBadge = sustainabilityBadge
    ? sustainabilityBadges[sustainabilityBadge]
    : null;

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
        {cuisine && (
          <p className="mt-0.5 text-body-small text-ink-3">{cuisine}</p>
        )}

        <p
          className={`mt-3 inline-flex items-center gap-1.5 text-body-small ${isOpen ? "text-ink-2" : "font-semibold text-warn-fg"}`}
        >
          <IconClock size={16} />
          {openingLabel(restaurant, isOpen)}
        </p>

        {SustainabilityBadge && (
          <div className="mt-3 flex flex-wrap gap-2">
            <SustainabilityBadge />
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t border-line-soft/60 pt-4">
            {co2SavedKg > 0 ? (
              <span className="rounded-md bg-mint-pale px-2.5 py-1.5 text-footer whitespace-nowrap text-forest-2">
                {formatKg(co2SavedKg)} kg de CO₂ ahorrados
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
