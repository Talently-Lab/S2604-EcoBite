import type { SustainabilityBadge } from "@/shared/types/restaurant";

/** A restaurant as the admin sees it (`GET /admin/restaurants`), active or not. */
export interface AdminRestaurant {
  id: number;
  name: string;
  /** Email of the restaurant's account. */
  contactEmail: string;
  address: string;
  /** `null` = no category assigned. */
  categoryId: number | null;
  /** Zone name, or empty string when it has none. */
  zone: string;
  /** Only active restaurants show up for customers and can use the portal. */
  active: boolean;
  badges: SustainabilityBadge[];
  orders: number;
  co2SavedKg: number;
  /** ISO date when it registered. */
  joinedAt: string;
}

export interface RestaurantCategory {
  id: number;
  name: string;
}

/** Delivery zone (`zonas_cobertura`). */
export interface CoverageZone {
  id: number;
  name: string;
}

/** Activity of the current month (`GET /admin/metrics`). */
export interface PlatformMetrics {
  /** Products and delivery of the delivered orders. */
  monthlySales: number;
  monthlyOrders: number;
  co2SavedKg: number;
}
