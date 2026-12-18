"use client";

import { useState } from "react";
import Link from "next/link";
import { badgeLabels, sustainabilityBadges } from "@/shared/lib/badges";
import { formatKg } from "@/shared/lib/format";
import { hoursOn, isScheduleOpen } from "@/shared/lib/openingHours";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import { getRestaurants } from "@/shared/services/catalogService";
import type { Restaurant, SustainabilityBadge } from "@/shared/types/restaurant";
import { chipStyles } from "@/shared/ui/chipStyles";
import {
  IconArrowRight,
  IconCargoBike,
  IconCheck,
  IconClock,
  IconCompostBox,
  IconLeaf,
} from "@/shared/ui/icons";
import { RestaurantPhoto } from "@/shared/ui/RestaurantPhoto";
import {
  Co2PhotoBadge,
  restaurantCardInteractive,
  restaurantCardSurface,
} from "@/shared/ui/restaurantCardParts";
import { landingSections, restaurantDetailRoute, routes } from "@/shared/config/routes";
import { SectionHeading } from "./SectionHeading";
import { BrandDot, Scribble } from "@/shared/ui/typography";

/** How many restaurants the section shows. */
const FEATURED_COUNT = 3;

const filterIcons: Record<SustainabilityBadge, typeof IconLeaf> = {
  biodegradable: IconCompostBox,
  sinEmisiones: IconCargoBike,
  ecoFriendly: IconLeaf,
};

const filterOptions: { value: SustainabilityBadge | "all"; label: string }[] = [
  { value: "all", label: "Todos" },
  ...sustainabilityBadges.map((badge) => ({ value: badge, label: badgeLabels[badge] })),
];

export function FeaturedRestaurants() {
  const [filter, setFilter] = useState<SustainabilityBadge | "all">("all");
  const { data, loading, error } = useRemoteData(getRestaurants, "landing-restaurants");
  const visible = (data ?? [])
    .filter((r) => filter === "all" || r.sustainabilityBadges.includes(filter))
    .slice(0, FEATURED_COUNT);

  return (
    <section
      id={landingSections.restaurants.id}
      aria-labelledby="restaurantes-title"
      className="mx-auto max-w-295 px-6 py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-5">
        <SectionHeading
          id="restaurantes-title"
          eyebrow="Restaurantes destacados"
          title={
            <>
              Tu próximo <Scribble>favorito</Scribble> está más cerca
              <BrandDot />
            </>
          }
        />
        <Link
          href={routes.explore}
          className="inline-flex items-center gap-2 font-semibold text-terracotta hover:text-terracotta-700"
        >
          Ver todos los locales <IconArrowRight size={18} />
        </Link>
      </div>

      <div
        role="group"
        aria-label="Filtrar restaurantes"
        className="mt-8 flex flex-wrap items-center gap-2"
      >
        {filterOptions.map((option) => {
          const active = option.value === filter;
          const Icon = option.value === "all" ? null : filterIcons[option.value];
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(option.value)}
              className={active ? chipStyles.active : chipStyles.idle}
            >
              {active ? (
                <IconCheck size={15} strokeWidth={2.4} />
              ) : (
                Icon && <Icon size={16} className="text-forest-2" />
              )}
              {option.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <ul aria-hidden="true" className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: FEATURED_COUNT }, (_, index) => (
            <li key={index}>
              <CardSkeleton />
            </li>
          ))}
        </ul>
      ) : visible.length > 0 ? (
        <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((restaurant) => (
            <li key={restaurant.id}>
              <RestaurantCard restaurant={restaurant} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-7 rounded-lg border border-line-soft bg-white p-8 text-center text-body text-ink-2">
          {error
            ? "No pudimos cargar los restaurantes. Probá de nuevo en un rato."
            : filter === "all"
              ? "Todavía no hay restaurantes activos."
              : `Todavía no hay restaurantes con "${badgeLabels[filter]}".`}
        </p>
      )}

      <p className="mt-10 text-center text-body-small text-ink-3">
        Estamos sumando nuevos sabores cada semana.
      </p>
    </section>
  );
}

function openingLabel(restaurant: Restaurant, isOpen: boolean) {
  const hours = hoursOn(restaurant.schedule, new Date());
  if (!hours) return "Cerrado hoy";
  return isOpen ? `Abierto · cierra a las ${hours.closingTime}` : `Abre a las ${hours.openingTime}`;
}

function RestaurantCard({ restaurant }: { restaurant: Restaurant }) {
  const { id, name, imageUrl, cuisine, co2SavedKg, sustainabilityBadges } = restaurant;
  const isOpen = isScheduleOpen(restaurant.schedule);

  return (
    <Link
      href={restaurantDetailRoute(id)}
      aria-label={`${name}: ver menú`}
      className={`${restaurantCardInteractive} focus-visible:shadow-focus focus-visible:outline-none`}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-sage">
        <RestaurantPhoto
          key={imageUrl}
          name={name}
          imageUrl={imageUrl}
          className="absolute inset-0 size-full transition-transform duration-500 group-hover:scale-105"
        />
        {co2SavedKg > 0 && (
          <Co2PhotoBadge>{formatKg(co2SavedKg)} kg de CO₂ ahorrados</Co2PhotoBadge>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-title-3 font-bold tracking-[-0.01em] text-forest">{name}</h3>
          <IconArrowRight
            size={20}
            className="mt-1 shrink-0 text-terracotta transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </div>
        {cuisine && <p className="mt-0.5 text-body-small text-ink-3">{cuisine}</p>}

        <p className="mt-3 inline-flex items-center gap-1.5 text-body-small text-ink-2">
          <IconClock size={16} /> {openingLabel(restaurant, isOpen)}
        </p>

        {sustainabilityBadges.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-body-small text-forest-2">
            {sustainabilityBadges.map((badge) => {
              const Icon = filterIcons[badge];
              return (
                <li key={badge} className="inline-flex items-center gap-1.5">
                  <Icon size={16} /> {badgeLabels[badge]}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Link>
  );
}

function CardSkeleton() {
  return (
    <div className={`${restaurantCardSurface} animate-pulse`}>
      <div className="aspect-4/3 bg-eco-100/60" />
      <div className="flex flex-col gap-3 p-5">
        <div className="h-6 w-3/4 rounded-sm bg-ink/10" />
        <div className="h-4 w-1/2 rounded-sm bg-ink/10" />
        <div className="h-4 w-2/3 rounded-sm bg-ink/10" />
      </div>
    </div>
  );
}
