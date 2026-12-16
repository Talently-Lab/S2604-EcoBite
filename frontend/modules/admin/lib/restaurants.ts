import type { StatusTone } from "@/shared/ui/dashboard";
import type { AdminRestaurant } from "../types";

export type RestaurantStatus = "active" | "inactive";

export const statusOf = (restaurant: AdminRestaurant): RestaurantStatus =>
  restaurant.active ? "active" : "inactive";

export const restaurantStatusConfig: Record<
  RestaurantStatus,
  { label: string; tone: StatusTone }
> = {
  active: { label: "Activo", tone: "success" },
  inactive: { label: "Inactivo", tone: "neutral" },
};

export const restaurantStatuses = Object.keys(
  restaurantStatusConfig,
) as RestaurantStatus[];

export const countActive = (restaurants: AdminRestaurant[]) =>
  restaurants.filter((restaurant) => restaurant.active).length;

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

/** `2025-03-12T…` → `12/03/2025` */
export const formatJoinedAt = (iso: string) =>
  dateFormatter.format(new Date(iso));
