"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  restaurantDetailRoute,
  routes,
  withNextParam,
} from "@/shared/config/routes";
import { isOpenNow } from "@/shared/lib/openingHours";
import { useNow } from "@/shared/lib/useNow";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import { useCartStore, useSessionStore } from "@/shared/stores";
import type { Dish } from "@/shared/types/dish";
import type { CatalogRestaurant } from "@/shared/types/restaurant";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { IconClock, IconLeaf, IconPin } from "@/shared/ui/icons";
import { DishCard } from "../components/DishCard";
import {
  Co2SavedBadge,
  sustainabilityBadges,
} from "../components/SustainabilityBadges";
import { useRestaurantDetail } from "../lib/restaurantData";

type MenuSort = "recommended" | "priceAsc" | "priceDesc" | "name";

const menuSortOptions: { value: MenuSort; label: string }[] = [
  { value: "recommended", label: "Recomendados" },
  { value: "priceAsc", label: "Menor precio" },
  { value: "priceDesc", label: "Mayor precio" },
  { value: "name", label: "Nombre" },
];

function sortDishes(dishes: Dish[], sort: MenuSort) {
  const sorted = [...dishes];
  if (sort === "priceAsc") sorted.sort((a, b) => a.price - b.price);
  if (sort === "priceDesc") sorted.sort((a, b) => b.price - a.price);
  if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));

  return sorted;
}

const backLink = (
  <Link
    href={routes.explore}
    className="inline-flex items-center gap-1 text-body-small font-semibold text-forest-2 hover:text-terracotta"
  >
    ← Volver a restaurantes
  </Link>
);

export function RestaurantDetailPage({ id }: { id: string }) {
  const detail = useRestaurantDetail(id);

  return (
    <div className="mx-auto w-full max-w-295 px-6 py-8">
      {backLink}
      {detail.status === "loading" && <DetailSkeleton />}
      {detail.status === "notFound" && (
        <Unavailable
          title="Este restaurante no está disponible"
          description="Puede que ya no forme parte de EcoBite o que el enlace sea incorrecto."
        />
      )}
      {detail.status === "error" && (
        <Unavailable
          title="No pudimos cargar el restaurante"
          description={detail.message}
        />
      )}
      {detail.status === "ready" && (
        <RestaurantDetail
          restaurant={detail.restaurant}
          dishes={detail.dishes}
        />
      )}
    </div>
  );
}

function RestaurantDetail({
  restaurant,
  dishes,
}: {
  restaurant: CatalogRestaurant;
  dishes: Dish[];
}) {
  const addItem = useCartStore((state) => state.addItem);
  const router = useRouter();
  const hasSession = useSessionStore((state) => state.user !== null);
  const sessionHydrated = usePersistHydrated(useSessionStore);
  const [sort, setSort] = useState<MenuSort>("recommended");
  const sortedDishes = useMemo(() => sortDishes(dishes, sort), [dishes, sort]);

  const closedNoticeId = useId();
  const now = useNow();
  const isOpen = isOpenNow(restaurant.openingTime, restaurant.closingTime, now);
  const Badge = sustainabilityBadges[restaurant.sustainabilityBadge];

  function addToCart(dish: Dish) {
    if (!sessionHydrated || !isOpen) return;
    if (!hasSession) {
      router.push(
        withNextParam(routes.login, restaurantDetailRoute(restaurant.id)),
      );
      return;
    }
    addItem({
      productId: dish.id,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      name: dish.name,
      unitPrice: dish.price,
      packagingType: dish.packagingType,
    });
    toast.success(`${dish.name} se agregó a tu pedido`);
  }

  return (
    <>
      <section className="mt-6 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-center">
        <div
          role={restaurant.imageUrl ? "img" : undefined}
          aria-label={
            restaurant.imageUrl
              ? `${restaurant.name}: propuesta gastronómica`
              : undefined
          }
          className="relative h-64 overflow-hidden rounded-[18px] bg-cover bg-center sm:h-80 lg:h-96"
          style={{
            backgroundImage: restaurant.imageUrl
              ? `url('${restaurant.imageUrl}')`
              : "linear-gradient(135deg, var(--color-eco-100), var(--color-olive-cream))",
          }}
        >
          {restaurant.certified && (
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1.5 text-[11px] font-bold tracking-wide text-forest-2 uppercase shadow-sm">
              <IconLeaf size={14} /> Certificado EcoBite
            </span>
          )}
        </div>

        <div>
          <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
            Restaurante EcoBite · {restaurant.zone}
          </p>
          <h1 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.1] font-bold tracking-tight text-forest">
            {restaurant.name}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-body-small text-ink-2">
            <span className="font-semibold text-ink">
              {restaurant.rating > 0
                ? `★ ${restaurant.rating.toLocaleString("es-AR")}`
                : "Nuevo en EcoBite"}
            </span>
            <span aria-hidden="true">·</span>
            <span>{restaurant.category}</span>
          </p>
          {restaurant.description && (
            <p className="mt-4 max-w-120 text-body text-ink-2">
              {restaurant.description}
            </p>
          )}

          <ul className="mt-5 flex flex-wrap gap-2">
            {Badge && (
              <li>
                <Badge />
              </li>
            )}
            <li>
              <Co2SavedBadge grams={String(restaurant.co2PerOrderGrams)} />
            </li>
          </ul>

          <dl className="mt-5 grid gap-2 text-body-small text-ink-2">
            <div className="flex items-center gap-2">
              <dt className="sr-only">Horario</dt>
              <IconClock size={18} className="text-eco-700" />
              <dd>
                {restaurant.openingTime} a {restaurant.closingTime} ·{" "}
                <span
                  className={
                    isOpen
                      ? "font-semibold text-eco-fg"
                      : "font-semibold text-warn-fg"
                  }
                >
                  {isOpen ? "Abierto ahora" : "Cerrado ahora"}
                </span>
              </dd>
            </div>
            {restaurant.address && (
              <div className="flex items-center gap-2">
                <dt className="sr-only">Dirección</dt>
                <IconPin size={18} className="text-eco-700" />
                <dd>{restaurant.address}</dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      <section aria-labelledby="menu-title" className="mt-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
              Hecho con ingredientes de estación
            </p>
            <h2
              id="menu-title"
              className="mt-1 font-display text-title-1 text-forest"
            >
              El menú <span className="text-terracotta">que te hace bien.</span>
            </h2>
            <p className="mt-1 text-body-small text-ink-2">
              Elegí tus favoritos. Cada envase es compostable.
            </p>
          </div>
          <label className="flex items-center gap-2 text-body-small text-ink-2">
            Ordenar por
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as MenuSort)}
              className="h-10 rounded-md border border-line-soft bg-surface px-3 text-body-small text-ink focus:border-eco-700 focus:shadow-focus-input focus:outline-none"
            >
              {menuSortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {!isOpen && (
          <p
            id={closedNoticeId}
            className="mt-6 flex items-start gap-3 rounded-md border border-amber/40 bg-amber-soft px-4 py-3 text-body-small text-warn-fg"
          >
            <IconClock size={20} className="mt-px shrink-0" />
            <span>
              <strong>Este local está cerrado ahora.</strong> Podés ver el menú
              y pedir desde las {restaurant.openingTime}.
            </span>
          </p>
        )}

        {sortedDishes.length === 0 ? (
          <p className="mt-8 rounded-lg border border-dashed border-line-soft px-4 py-12 text-center text-body-small text-ink-3">
            Este local todavía no tiene platos disponibles.
          </p>
        ) : (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sortedDishes.map((dish) => (
              <li key={dish.id}>
                <DishCard
                  dish={dish}
                  canOrder={isOpen}
                  disabledReasonId={isOpen ? undefined : closedNoticeId}
                  onAdd={addToCart}
                />
              </li>
            ))}
          </ul>
        )}
        <p className="mt-8 text-footer font-normal text-ink-3">
          El impacto de CO₂ es una estimación por pedido según la distancia y el
          tipo de entrega.
        </p>
      </section>
    </>
  );
}

function Unavailable({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
      <h1 className="font-display text-title-2 text-forest">{title}</h1>
      <p className="max-w-105 text-body text-ink-2">{description}</p>
      <Link href={routes.explore} className={`${buttonStyles.primary} mt-3`}>
        Ver restaurantes
      </Link>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mt-6 grid animate-pulse gap-8 lg:grid-cols-[1.1fr_1fr]"
    >
      <div className="h-64 rounded-[18px] bg-eco-100/60 sm:h-80 lg:h-96" />
      <div className="flex flex-col justify-center gap-4">
        <div className="h-4 w-40 rounded bg-ink/10" />
        <div className="h-10 w-3/4 rounded bg-ink/10" />
        <div className="h-4 w-1/2 rounded bg-ink/10" />
        <div className="h-16 w-full rounded bg-ink/10" />
      </div>
    </div>
  );
}
