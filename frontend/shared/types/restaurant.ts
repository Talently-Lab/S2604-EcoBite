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

/** Opening hours of one day, `HH:mm` local time. */
export interface DayHours {
  openingTime: string;
  /** May be earlier than `openingTime` (closes after midnight). */
  closingTime: string;
}

/**
 * Hours of the week: index 0 is Monday and 6 is Sunday (`dia_semana`).
 * `null` = no hours loaded for that day: the restaurant counts as closed.
 */
export type WeeklySchedule = (DayHours | null)[];

/** A restaurant as customers see it (`/explore`, detail page, cart). */
export interface Restaurant {
  id: number;
  name: string;
  /** Empty string = no image (a placeholder is shown). */
  imageUrl: string;
  /** Restaurant category (`categoria`). Empty string = none assigned. */
  cuisine: string;
  description: string;
  address: string;
  sustainabilityBadge: SustainabilityBadge | null;
  /** CO₂ avoided by all of its delivered orders, in kg. */
  co2SavedKg: number;
  schedule: WeeklySchedule;
}
