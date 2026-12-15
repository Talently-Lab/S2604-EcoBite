/**
 * Packaging of a product (`tipo_envase`): the three types of the backend, and
 * the dataset ones the restaurant portal mock still uses.
 */
export type PackagingType =
  | "biodegradable"
  | "compostable"
  | "reutilizable"
  | "contenedor_bagazo"
  | "caja_biodegradable"
  | "envoltorio_compostable"
  | "bowl_biodegradable"
  | "vaso_biodegradable";

export type DishCategory = "Principal" | "Entrada" | "Postre" | "Bebida";

/** A product of a restaurant's menu (`productos`). */
export interface Dish {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  category: DishCategory;
  price: number;
  /** Empty string = no photo. */
  imageUrl: string;
  /** Each unit of a dish with packaging counts as one compostable package. */
  packagingType: PackagingType | null;
  /** Points the customer earns when buying it. */
  ecoPoints: number;
  /** Eco material of the restaurant inventory used to package it (portal only). */
  materialId: number | null;
  available: boolean;
}

/** A product of a restaurant's menu, as customers see it. */
export interface MenuDish {
  id: number;
  restaurantId: number;
  name: string;
  description: string;
  /** Product category (`categoria`). Empty string = none. */
  category: string;
  price: number;
  /** Empty string = no photo. */
  imageUrl: string;
  packagingType: PackagingType | null;
}
