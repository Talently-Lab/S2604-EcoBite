import { isScheduleOpen } from "@/shared/lib/openingHours";
import type { Restaurant } from "@/shared/types/restaurant";
import type { SortOption } from "../types";

/** Seal filters are exclusive: selecting one replaces every other filter. */
export const ALL_FILTER = "all";
export const ECO_SEAL_FILTER = "eco";

export type Option<T extends string = string> = { value: T; label: string };

export const sealOptions: Option[] = [
  { value: ALL_FILTER, label: "Todos" },
  { value: ECO_SEAL_FILTER, label: "Con sello eco" },
];

export const sortOptions: Option<SortOption>[] = [
  { value: "name", label: "Nombre" },
  { value: "open", label: "Abiertos primero" },
];

const sealValues = new Set(sealOptions.map((option) => option.value));

export const isSealFilter = (value: string) => sealValues.has(value);

export function toggleFilter(
  filters: string[],
  value: string,
  checked: boolean,
): string[] {
  const withoutSeals = filters.filter((item) => !isSealFilter(item));
  return checked
    ? [...withoutSeals, value]
    : withoutSeals.filter((item) => item !== value);
}

/** One option per restaurant category present in the list, sorted by name. */
export function cuisineOptions(restaurants: Restaurant[]): Option[] {
  const cuisines = new Set(
    restaurants.map((restaurant) => restaurant.cuisine).filter(Boolean),
  );
  return [...cuisines]
    .sort((a, b) => a.localeCompare(b))
    .map((cuisine) => ({ value: cuisine, label: cuisine }));
}

export function sortAndFilter(
  restaurants: Restaurant[],
  sortBy?: SortOption,
  filters?: string[],
  now = new Date(),
): Restaurant[] {
  let result = [...restaurants];

  if (sortBy === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "open") {
    result.sort(
      (a, b) =>
        Number(isScheduleOpen(b.schedule, now)) -
        Number(isScheduleOpen(a.schedule, now)),
    );
  }

  if (filters?.includes(ECO_SEAL_FILTER)) {
    result = result.filter((item) => item.sustainabilityBadges.length > 0);
  } else if (filters?.length && !filters.includes(ALL_FILTER)) {
    result = result.filter((item) => filters.includes(item.cuisine));
  }

  return result;
}
