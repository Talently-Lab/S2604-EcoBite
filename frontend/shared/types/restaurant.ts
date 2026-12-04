/** Restaurant status managed by the admin. Only `active` ones are visible to customers. */
export type RestaurantStatus = "pending" | "active" | "suspended";

/** Values of the restaurant-level packaging filter in explore. */
export type RestaurantPackaging = "biodegradable" | "compostable" | "reutilizable";

/** Badge shown on the restaurant card (`badgesSustentabilidad`). */
export type SustainabilityBadge = "biodegradable" | "sinEmisiones" | "ecoFriendly";

/**
 * A restaurant of the shared catalog: the admin manages it, customers browse
 * it and the restaurant portal works on one of them.
 */
export interface CatalogRestaurant {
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
  /** Empty string = no image (the card shows a placeholder). */
  imageUrl: string;
  /** `HH:mm`, local time. */
  openingTime: string;
  /** `HH:mm`, local time. May be earlier than `openingTime` (closes after midnight). */
  closingTime: string;
  /** Fixed in the mock (customer ratings are out of the MVP). 0 = no rating yet. */
  rating: number;
  /** Estimated CO₂ avoided per order, in grams. */
  co2PerOrderGrams: number;
  sustainabilityBadge: SustainabilityBadge;
  packagingType: RestaurantPackaging;
  /** Cuisine value used by the explore filters (`cocina`). */
  cuisine: string;
  description: string;
  address: string;
}

export type RestaurantFormValues = Pick<
  CatalogRestaurant,
  | "name"
  | "category"
  | "contactEmail"
  | "zone"
  | "certified"
  | "imageUrl"
  | "openingTime"
  | "closingTime"
>;
