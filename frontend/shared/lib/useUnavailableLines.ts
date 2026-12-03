import { useMemo } from "react";
import { USE_MOCKS } from "@/shared/config/env";
import { isOpenNow } from "@/shared/lib/openingHours";
import { useNow } from "@/shared/lib/useNow";
import { useCatalogStore, useDishesStore } from "@/shared/stores";
import type { CartLine } from "@/shared/types/cart";
import type { Dish } from "@/shared/types/dish";
import type { CatalogRestaurant } from "@/shared/types/restaurant";

/**
 * Why a cart line can't be ordered right now. `restaurantClosed` is temporary
 * (closed by schedule); the other two mean the line has to be removed.
 */
export type LineIssue =
  | { kind: "restaurantInactive" }
  | { kind: "productUnavailable" }
  | { kind: "restaurantClosed"; opensAt: string };

/** Issues by `productId`. Lines that can be ordered aren't in the map. */
export type LineIssues = ReadonlyMap<number, LineIssue>;

type ProductRef = { productId: number; restaurantId: number };

/**
 * Issue of one product of a restaurant, or `null` if it can be ordered.
 * A removed/suspended restaurant or an unavailable dish wins over "closed".
 */
export function getLineIssue(
  { productId, restaurantId }: ProductRef,
  restaurants: CatalogRestaurant[],
  dishes: Dish[],
  now: Date,
): LineIssue | null {
  const restaurant = restaurants.find((item) => item.id === restaurantId);
  if (restaurant?.status !== "active") return { kind: "restaurantInactive" };

  const dish = dishes.find((item) => item.id === productId);
  if (!dish?.available || dish.restaurantId !== restaurantId)
    return { kind: "productUnavailable" };

  if (!isOpenNow(restaurant.openingTime, restaurant.closingTime, now))
    return { kind: "restaurantClosed", opensAt: restaurant.openingTime };

  return null;
}

export const isRemovalIssue = (issue: LineIssue | undefined) =>
  issue !== undefined && issue.kind !== "restaurantClosed";

export function closedUntil(
  lines: CartLine[],
  issues: LineIssues,
): string | null {
  for (const line of lines) {
    const issue = issues.get(line.productId);
    if (issue?.kind === "restaurantClosed") return issue.opensAt;
  }
  return null;
}

export const closedLabel = (opensAt: string) =>
  `Cerrado ahora · abre a las ${opensAt}`;

export const UNAVAILABLE_LINE_LABEL = "Ya no está disponible";

const NONE: LineIssues = new Map();

function useMockUnavailableLines(lines: CartLine[]): LineIssues {
  const restaurants = useCatalogStore((state) => state.restaurants);
  const dishes = useDishesStore((state) => state.dishes);
  const now = useNow();
  return useMemo(() => {
    const issues = new Map<number, LineIssue>();
    for (const line of lines) {
      const issue = getLineIssue(line, restaurants, dishes, now);
      if (issue) issues.set(line.productId, issue);
    }
    return issues;
  }, [lines, restaurants, dishes, now]);
}

function useApiUnavailableLines(lines: CartLine[]): LineIssues {
  // TODO: the backend validates restaurants, products and opening hours on POST /orders.
  void lines;
  return NONE;
}

/**
 * Cart lines that can't be ordered now, with the reason: the restaurant is no
 * longer active, the dish was removed or sold out, or the restaurant is closed
 * by schedule.
 */
export const useUnavailableLines = USE_MOCKS
  ? useMockUnavailableLines
  : useApiUnavailableLines;
