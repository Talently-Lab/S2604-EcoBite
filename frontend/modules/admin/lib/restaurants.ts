import type { ComponentType } from "react";
import type { StatusTone } from "@/shared/ui/dashboard";
import { IconCheck, IconPause, IconRestore } from "@/shared/ui/icons";
import type { CatalogRestaurant, RestaurantStatus } from "@/shared/types/restaurant";

export const restaurantStatusConfig: Record<
  RestaurantStatus,
  { label: string; tone: StatusTone }
> = {
  active: { label: "Activo", tone: "success" },
  pending: { label: "Pendiente", tone: "warning" },
  suspended: { label: "Suspendido", tone: "neutral" },
};

export type StatusActionIntent = "activate" | "suspend";

/** The single status change available from each status. */
export const restaurantStatusAction: Record<
  RestaurantStatus,
  {
    verb: string;
    title: string;
    Icon: ComponentType<{ size?: number }>;
    tone: "default" | "danger";
    intent: StatusActionIntent;
  }
> = {
  pending: {
    verb: "Aprobar",
    title: "Aprobar (dar de alta)",
    Icon: IconCheck,
    tone: "default",
    intent: "activate",
  },
  active: {
    verb: "Suspender",
    title: "Suspender (dar de baja)",
    Icon: IconPause,
    tone: "danger",
    intent: "suspend",
  },
  suspended: {
    verb: "Reactivar",
    title: "Reactivar",
    Icon: IconRestore,
    tone: "default",
    intent: "activate",
  },
};

export const restaurantStatuses = Object.keys(
  restaurantStatusConfig,
) as RestaurantStatus[];

export const countByStatus = (
  restaurants: CatalogRestaurant[],
  status: RestaurantStatus,
) => restaurants.filter((restaurant) => restaurant.status === status).length;

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

/** `2025-03-12` → `12/03/2025` */
export const formatJoinedAt = (iso: string) =>
  dateFormatter.format(new Date(iso));
