import type { Restaurant, SortOption } from "../types";
import { isOpenNow } from "@/shared/lib/openingHours";

/** Seal filters are exclusive: selecting one replaces every other filter. */
export const ALL_FILTER = "all";
export const ECO_SEAL_FILTER = "eco";

type Option<T extends string = string> = { value: T; label: string };

// Values must match the `cocina` / `tipoEnvase` sent by the backend.
export const cuisineOptions: Option[] = [
  { value: "vegana", label: "Vegana" },
  { value: "vegetariana", label: "Vegetariana" },
  { value: "saludable", label: "Saludable" },
  { value: "parrilla", label: "Parrilla" },
  { value: "pizza", label: "Pizza" },
];

export const packagingOptions: Option[] = [
  { value: "biodegradable", label: "Biodegradable" },
  { value: "compostable", label: "Compostable" },
  { value: "reutilizable", label: "Reutilizable" },
];

export const sealOptions: Option[] = [
  { value: ALL_FILTER, label: "Todos" },
  { value: ECO_SEAL_FILTER, label: "Con sello eco" },
];

export const sortOptions: Option<SortOption>[] = [
  { value: "name", label: "Nombre" },
  { value: "open", label: "Abiertos primero" },
  { value: "rating", label: "Mejor puntuación" },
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

export function cuisineLabel(value: string) {
  return (
    cuisineOptions.find((option) => option.value === value)?.label ??
    value.charAt(0).toUpperCase() + value.slice(1)
  );
}

export function sortAndFilter(
  restaurants: Restaurant[],
  sortBy?: SortOption,
  filters?: string[],
): Restaurant[] {
  let result = [...restaurants];

  if (sortBy === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortBy === "open") {
    result.sort((a, b) => {
      const isOpenA = isOpenNow(a.openingTime, a.closingTime) ? 1 : 0;
      const isOpenB = isOpenNow(b.openingTime, b.closingTime) ? 1 : 0;
      return isOpenB - isOpenA;
    });
  } else if (sortBy === "rating") {
    result.sort((a, b) => b.metadata.rating - a.metadata.rating);
  }

  if (filters?.includes(ECO_SEAL_FILTER)) {
    result = result.filter(
      (item) => item.metadata.sustainabilityBadge === "ecoFriendly",
    );
  } else if (filters?.length && !filters.includes(ALL_FILTER)) {
    result = result.filter(
      (item) =>
        filters.includes(item.metadata.cuisine) ||
        filters.includes(item.metadata.packagingType),
    );
  }

  return result;
}
