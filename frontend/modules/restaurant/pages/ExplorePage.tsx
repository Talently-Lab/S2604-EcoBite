"use client";

import { useMemo, useState } from "react";
import { formatList } from "@/shared/lib/format";
import { useZones } from "@/shared/services/zonesService";
import { IconSettings } from "@/shared/ui/icons";
import { compactSelectClasses } from "@/shared/ui/selectStyles";
import { BrandDot, Eyebrow, Scribble } from "@/shared/ui/typography";
import { FilterPanel } from "../components/FilterPanel";
import { RestaurantList } from "../components/RestaurantList";
import {
  ALL_FILTER,
  cuisineOptions,
  sortAndFilter,
  sortOptions,
} from "../lib/filters";
import { useExploreRestaurants } from "../lib/restaurantData";
import type { SortOption } from "../types";

const FILTER_PANEL_ID = "explore-filters";

export function ExplorePage() {
  const [sortBy, setSortBy] = useState<SortOption>("name");
  const [filters, setFilters] = useState<string[]>([]);
  const [areFiltersOpen, setAreFiltersOpen] = useState(false);
  const { restaurants, loading, error, reload } = useExploreRestaurants();
  const zones = useZones();
  const zoneNames = (zones.data ?? []).map((zone) => zone.name);

  const cuisines = useMemo(() => cuisineOptions(restaurants), [restaurants]);
  // Without the clock as a dependency: a new list sends the pagination back to page 1.
  const visibleRestaurants = useMemo(
    () => sortAndFilter(restaurants, sortBy, filters),
    [restaurants, sortBy, filters],
  );
  const count = visibleRestaurants.length;
  const activeFilters = filters.filter(
    (filter) => filter !== ALL_FILTER,
  ).length;

  return (
    <div className="mx-auto w-full max-w-295 px-6 py-10">
      <header>
        <Eyebrow>
          Explorar
          {zoneNames.length > 0 && ` · ${formatList(zoneNames)}`}
        </Eyebrow>
        <h1 className="mt-3 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.15] font-bold tracking-tight text-balance text-forest">
          Restaurantes eco-friendly <Scribble>cerca tuyo</Scribble>
          <BrandDot />
        </h1>
        <p className="mt-3 max-w-150 text-body text-ink-2">
          Locales con envases compostables y entregas de bajas emisiones. Elegí
          uno y mirá su menú.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr] lg:items-start lg:gap-8">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:col-start-2 lg:row-start-1">
          <p aria-live="polite" className="text-body-small text-ink-2">
            {loading ? (
              "Buscando locales…"
            ) : error ? null : (
              <>
                <strong className="font-semibold text-ink">{count}</strong>{" "}
                {count === 1 ? "local" : "locales"}
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAreFiltersOpen((open) => !open)}
              aria-expanded={areFiltersOpen}
              aria-controls={FILTER_PANEL_ID}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-line-soft bg-surface px-3.5 text-body-small font-semibold text-ink transition-colors hover:border-eco-700 hover:bg-eco-100 hover:text-eco-700 active:bg-eco-200 focus-visible:shadow-focus focus-visible:outline-none lg:hidden"
            >
              <IconSettings size={18} />
              {areFiltersOpen ? "Ocultar filtros" : "Filtros"}
              {activeFilters > 0 && (
                <span className="min-w-5 rounded-pill bg-terracotta px-1.5 text-center text-footer text-white">
                  <span className="sr-only">(activos: </span>
                  {activeFilters}
                  <span className="sr-only">)</span>
                </span>
              )}
            </button>
            <label className="flex items-center gap-2.5 text-body-small font-semibold text-ink-2">
              <span className="max-sm:sr-only">Ordenar por</span>
              <select
                value={sortBy}
                onChange={(event) =>
                  setSortBy(event.target.value as SortOption)
                }
                className={compactSelectClasses}
              >
                {sortOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <aside className="lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <FilterPanel
            id={FILTER_PANEL_ID}
            cuisineOptions={cuisines}
            filters={filters}
            onFiltersChange={setFilters}
            isOpenOnMobile={areFiltersOpen}
          />
        </aside>

        <section aria-label="Resultados" className="lg:col-start-2">
          <RestaurantList
            restaurants={visibleRestaurants}
            loading={loading}
            error={error}
            onRetry={reload}
            hasFilters={activeFilters > 0}
            onClearFilters={() => setFilters([])}
          />
        </section>
      </div>
    </div>
  );
}
