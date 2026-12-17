import Link from "next/link";
import { restaurantDetailRoute } from "@/shared/config/routes";
import { formatKg } from "@/shared/lib/format";
import { hoursOn, isScheduleOpen } from "@/shared/lib/openingHours";
import type { Restaurant } from "@/shared/types/restaurant";
import { Co2PhotoBadge, restaurantCardInteractive } from "@/shared/ui/restaurantCardParts";
import { IconArrowRight, IconClock } from "@/shared/ui/icons";
import { sustainabilityBadges } from "./SustainabilityBadges";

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
      className={`${restaurantCardInteractive} relative has-focus-visible:shadow-focus`}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-sage">
        <div
          aria-hidden="true"
          className={`absolute inset-0 grid place-items-center bg-cover bg-center transition-transform duration-500 group-hover:scale-105 ${isOpen ? "" : "opacity-70 saturate-50"}`}
          style={{
            backgroundImage: hasImage
              ? `url('${imageUrl}')`
              : "linear-gradient(135deg, var(--color-eco-100), var(--color-olive-cream))",
          }}
        >
          {!hasImage && (
            <span className="font-display text-[56px] leading-none font-bold text-eco-700">
              {name.charAt(0)}
            </span>
          )}
        </div>
        {co2SavedKg > 0 && (
          <Co2PhotoBadge>{formatKg(co2SavedKg)} kg de CO₂ ahorrados</Co2PhotoBadge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-title-3 font-bold tracking-[-0.01em] text-forest">
            <Link
              href={restaurantDetailRoute(id)}
              className="focus-visible:outline-none after:absolute after:inset-0 after:rounded-lg after:content-['']"
            >
              {name}
              <span className="sr-only">
                {isOpen ? ": ver menú" : ": ver menú (cerrado ahora)"}
              </span>
            </Link>
          </h3>
          <IconArrowRight
            size={20}
            className={`mt-1 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 ${isOpen ? "text-terracotta" : "text-ink-3"}`}
          />
        </div>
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

      </div>
    </article>
  );
}
