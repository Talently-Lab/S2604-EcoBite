export type SortOption = "name" | "open";

/** An option of a backend list (`categoria_producto`, `tipos_envase`). */
export interface Option {
  id: number;
  name: string;
}

/** A product of the logged-in restaurant, active or not (portal only). */
export interface PortalDish {
  id: number;
  name: string;
  description: string;
  price: number;
  /** Empty string = no photo. */
  imageUrl: string;
  categoryId: number;
  category: string;
  packagingTypeId: number;
  packagingType: string;
  /** Inactive products don't show up in the customers' menu. */
  active: boolean;
}

export type DishValues = Pick<
  PortalDish,
  "name" | "description" | "price" | "imageUrl" | "categoryId" | "packagingTypeId"
>;

/** Lists the dish form needs. */
export interface DishOptions {
  categories: Option[];
  packagingTypes: Option[];
}

/** Profile of the logged-in restaurant (`GET /restaurants/me`). */
export interface RestaurantProfile {
  name: string;
  address: string;
  description: string;
  /** Empty string = no image. */
  imageUrl: string;
}

export interface ProfileValues extends RestaurantProfile {
  /** `null` = keep the saved zone (the backend doesn't return it yet). */
  zoneId: number | null;
}

/** A customer of the restaurant, computed from its orders. */
export interface Customer {
  id: string;
  name: string;
  /** Empty string = unknown. */
  email: string;
  /** Phone of their latest order. Empty string = none. */
  phone: string;
  /** Zone of their latest order. Empty string = unknown. */
  zone: string;
  /** Orders that weren't cancelled. */
  orders: number;
  /** Products of those orders, without delivery. */
  totalSpent: number;
  co2SavedKg: number;
  /** ISO date. */
  firstOrderAt: string;
  /** ISO date. */
  lastOrderAt: string;
}
