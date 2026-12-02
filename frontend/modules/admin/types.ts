export type RestaurantStatus = "pending" | "active" | "suspended";

export interface ManagedRestaurant {
  id: number;
  name: string;
  category: string;
  contactEmail: string;
  zone: string;
  certified: boolean;
  status: RestaurantStatus;
  orders: number;
  /** ISO date when it joined the platform. */
  joinedAt: string;
}

export type RestaurantFormValues = Pick<
  ManagedRestaurant,
  "name" | "category" | "contactEmail" | "zone" | "certified"
>;

export type Currency = "ARS";

export interface GeneralSettings {
  platformName: string;
  supportEmail: string;
  currency: Currency;
}

export interface PlatformMetrics {
  monthlySales: number;
  monthlyOrders: number;
  co2SavedKg: number;
}

export interface AdminProfile {
  name: string;
  role: string;
}
