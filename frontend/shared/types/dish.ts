/** Packaging types of the dataset (`tipo_envase`). */
export type PackagingType =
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
