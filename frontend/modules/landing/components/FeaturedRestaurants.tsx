"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { chipStyles } from "@/shared/ui/chipStyles";
import {
  IconArrowRight,
  IconCargoBike,
  IconCheck,
  IconClock,
  IconCompostBox,
  IconLeaf,
} from "@/shared/ui/icons";
import { Co2PhotoBadge, restaurantCardInteractive } from "@/shared/ui/restaurantCardParts";
import { landingSections, routes } from "@/shared/config/routes";
import {
  featuredRestaurants,
  restaurantFilters,
  type FeaturedRestaurant,
  type RestaurantTag,
} from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { BrandDot, Scribble } from "@/shared/ui/typography";

const filterIcons: Record<RestaurantTag, typeof IconLeaf> = {
  "plant-based": IconLeaf,
  compostable: IconCompostBox,
  bike: IconCargoBike,
};

export function FeaturedRestaurants() {
  const [filter, setFilter] = useState<RestaurantTag | "all">("all");
  const visible =
    filter === "all"
      ? featuredRestaurants
      : featuredRestaurants.filter((r) => r.tags.includes(filter));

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
        {restaurantFilters.map((option) => {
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

      <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((restaurant) => (
          <li key={restaurant.slug}>
            <RestaurantCard restaurant={restaurant} />
          </li>
        ))}
      </ul>

      <p className="mt-10 text-center text-body-small text-ink-3">
        Estamos sumando nuevos sabores cada semana.
      </p>
    </section>
  );
}

function RestaurantCard({ restaurant }: { restaurant: FeaturedRestaurant }) {
  // The landing restaurants are fixed content: their ids don't match the
  // backend catalog, so the link goes to the full list.
  const menuHref = routes.explore;

  return (
    <Link
      href={menuHref}
      aria-label={`${restaurant.name}: ver locales`}
      className={`${restaurantCardInteractive} focus-visible:shadow-focus focus-visible:outline-none`}
    >
      <div className="relative aspect-4/3 overflow-hidden bg-sage">
        <Image
          src={restaurant.image}
          alt={restaurant.imageAlt}
          fill
          sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <Co2PhotoBadge>−{restaurant.co2SavedGrams} g CO₂ por pedido</Co2PhotoBadge>
      </div>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-title-3 font-bold tracking-[-0.01em] text-forest">{restaurant.name}</h3>
          <IconArrowRight
            size={20}
            className="mt-1 shrink-0 text-terracotta transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </div>
        <p className="mt-0.5 text-body-small text-ink-3">
          {restaurant.cuisine} · {restaurant.neighborhood}
        </p>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-body-small text-ink-2">
          <span className="inline-flex items-center gap-1.5">
            <IconClock size={16} /> {restaurant.deliveryTime}
          </span>
          <span className="inline-flex items-center gap-1.5 text-forest-2">
            <IconCargoBike size={16} /> {restaurant.delivery}
          </span>
        </div>
      </div>
    </Link>
  );
}
