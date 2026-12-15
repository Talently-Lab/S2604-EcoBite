"use client";

import { useRef, useState } from "react";
import { buttonStyles } from "@/shared/ui/buttonStyles";
import { Pagination, scrollToListTop } from "@/shared/ui/Pagination";
import type { Restaurant } from "@/shared/types/restaurant";
import { RestaurantCard } from "./RestaurantCard";
import { RestaurantCardSkeleton } from "./RestaurantCardSkeleton";

const PAGE_SIZE = 9;

const grid = "grid gap-6 sm:grid-cols-2 xl:grid-cols-3";

type RestaurantListProps = {
  /** Already sorted and filtered. */
  restaurants: Restaurant[];
  loading: boolean;
  error: string | null;
  hasFilters: boolean;
  onClearFilters: () => void;
};

export function RestaurantList({
  restaurants: sortedRestaurants,
  loading,
  error,
  hasFilters,
  onClearFilters,
}: RestaurantListProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const listRef = useRef<HTMLUListElement>(null);

  // Go back to page 1 whenever the list changes (adjusting state during render, not in an effect).
  const [previousList, setPreviousList] = useState(sortedRestaurants);
  if (previousList !== sortedRestaurants) {
    setPreviousList(sortedRestaurants);
    setCurrentPage(1);
  }

  const lastIndex = currentPage * PAGE_SIZE;
  const visibleRestaurants = sortedRestaurants.slice(
    lastIndex - PAGE_SIZE,
    lastIndex,
  );
  const totalPages = Math.ceil(sortedRestaurants.length / PAGE_SIZE);

  function goToPage(page: number) {
    setCurrentPage(page);
    scrollToListTop(listRef.current);
  }

  if (loading) {
    return (
      <div className={grid}>
        {Array.from({ length: 6 }).map((_, i) => (
          <RestaurantCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-line-soft bg-surface px-4 py-12 text-center text-body text-ink-2"
      >
        {error}
      </p>
    );
  }

  if (sortedRestaurants.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-line-soft px-6 py-14 text-center">
        <h2 className="text-title-3 text-forest">
          {hasFilters
            ? "No encontramos locales con esos filtros"
            : "Todavía no hay locales disponibles"}
        </h2>
        <p className="max-w-105 text-body-small text-ink-2">
          {hasFilters
            ? "Probá quitando algunos filtros para ver más opciones."
            : "Estamos sumando nuevos sabores cada semana."}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className={`${buttonStyles.outline} mt-3 py-2.5`}
          >
            Limpiar filtros
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      <ul ref={listRef} className={`${grid} scroll-mt-28`}>
        {visibleRestaurants.map((restaurant) => (
          <li key={restaurant.id}>
            <RestaurantCard restaurant={restaurant} />
          </li>
        ))}
      </ul>
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={goToPage}
        label="Paginación de restaurantes"
        className="mt-10"
      />
    </>
  );
}
