/** Restaurant as shown in the explore list. */
export interface Restaurant {
  id: string;
  imageUrl: string;
  name: string;
  day: string;
  openingTime: string;
  closingTime: string;
  metadata: {
    cuisine: string;
    sustainabilityBadge: string;
    co2Saved: string;
    rating: number;
    packagingType: string;
  };
}

/** Full restaurant detail (not wired yet). */
export interface RestaurantDetail {
  id: string;
  imageUrl: string;
  name: string;
  day: string;
  openingTime: string;
  closingTime: string;
  sustainabilityBadge: string;
  co2Saved: string;
  rating: number;
  description: string;
  latitude: number;
  longitude: number;
}

export type SortOption = "name" | "open" | "rating";

export type DishCategory = "Principal" | "Entrada" | "Postre" | "Bebida";

export interface Dish {
  id: number;
  name: string;
  category: DishCategory;
  price: number;
  /** Points the customer earns when buying it. */
  ecoPoints: number;
  /** Eco material used to package it. */
  materialId: number | null;
  available: boolean;
}

export type MaterialType =
  | "Envase compostable"
  | "Bolsa reciclada"
  | "Cubiertos compostables"
  | "Vaso compostable"
  | "Reutilizable";

export interface EcoMaterial {
  id: number;
  name: string;
  type: MaterialType;
  supplier: string;
  stock: number;
  /** Below this stock the material needs restocking. */
  minStock: number;
}

export type MaterialStatus = "available" | "low" | "out";

export interface Customer {
  id: number;
  name: string;
  email: string;
  zone: string;
  orders: number;
  totalSpent: number;
  co2SavedKg: number;
  /** ISO date. */
  firstOrderAt: string;
  /** ISO date. */
  lastOrderAt: string;
}

export interface RestaurantProfile {
  name: string;
  address: string;
}
