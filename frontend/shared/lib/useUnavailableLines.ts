import { useMemo } from "react";
import { hoursOn, isScheduleOpen } from "@/shared/lib/openingHours";
import { useNow } from "@/shared/lib/useNow";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import {
  getCatalogFor,
  type CatalogSnapshot,
} from "@/shared/services/catalogService";
import type { CartLine } from "@/shared/types/cart";

/**
 * Why a cart line can't be ordered right now. `restaurantClosed` is temporary
 * (closed by schedule, `opensAt` is `null` when it has no hours for today);
 * the other two mean the line has to be removed.
 */
export type LineIssue =
  | { kind: "restaurantInactive" }
  | { kind: "productUnavailable" }
  | { kind: "restaurantClosed"; opensAt: string | null };

/** Issues by `productId`. Lines that can be ordered aren't in the map. */
export type LineIssues = ReadonlyMap<number, LineIssue>;

type ProductRef = { productId: number; restaurantId: number };

/**
 * Issue of one product of a restaurant, or `null` if it can be ordered.
 * An inactive restaurant or an unavailable product wins over "closed". A
 * product whose menu couldn't be loaded isn't flagged: the backend checks it.
 */
export function getLineIssue(
  { productId, restaurantId }: ProductRef,
  catalog: CatalogSnapshot,
  now: Date,
): LineIssue | null {
  const restaurant = catalog.restaurants.find(
    (item) => item.id === restaurantId,
  );
  if (!restaurant) return { kind: "restaurantInactive" };

  const menu = catalog.menus.get(restaurantId);
  if (menu && !menu.some((dish) => dish.id === productId))
    return { kind: "productUnavailable" };

  if (!isScheduleOpen(restaurant.schedule, now))
    return {
      kind: "restaurantClosed",
      opensAt: hoursOn(restaurant.schedule, now)?.openingTime ?? null,
    };

  return null;
}

export const isRemovalIssue = (issue: LineIssue | undefined) =>
  issue !== undefined && issue.kind !== "restaurantClosed";

/** The closed issue of the first closed line, or `null` if none is closed. */
export function closedIssue(
  lines: CartLine[],
  issues: LineIssues,
): Extract<LineIssue, { kind: "restaurantClosed" }> | null {
  for (const line of lines) {
    const issue = issues.get(line.productId);
    if (issue?.kind === "restaurantClosed") return issue;
  }
  return null;
}

export const closedLabel = (opensAt: string | null) =>
  opensAt
    ? `Cerrado ahora · abre a las ${opensAt}`
    : "Cerrado ahora · sin horario para hoy";

export const UNAVAILABLE_LINE_LABEL = "Ya no está disponible";

const NONE: LineIssues = new Map();

/** Catalog of the given restaurants; loads again when the set changes. */
export function useCatalogFor(restaurantIds: number[]): CatalogSnapshot | null {
  const ids = [...new Set(restaurantIds)].sort((a, b) => a - b);
  const key = ids.join(",");
  const { data } = useRemoteData(
    () =>
      ids.length > 0
        ? getCatalogFor(ids)
        : Promise.resolve({ restaurants: [], menus: new Map() }),
    `catalog:${key}`,
  );
  return data;
}

/**
 * Cart lines that can't be ordered now, with the reason: the restaurant is no
 * longer active, the product was removed or deactivated, or the restaurant is
 * closed by schedule. Nothing is flagged until the catalog loads.
 */
export function useUnavailableLines(lines: CartLine[]): LineIssues {
  const catalog = useCatalogFor(lines.map((line) => line.restaurantId));
  const now = useNow();
  return useMemo(() => {
    if (!catalog) return NONE;
    const issues = new Map<number, LineIssue>();
    for (const line of lines) {
      const issue = getLineIssue(line, catalog, now);
      if (issue) issues.set(line.productId, issue);
    }
    return issues;
  }, [lines, catalog, now]);
}
