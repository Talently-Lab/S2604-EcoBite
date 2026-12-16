/** Packaging of a product (`tipos_envase`). */
export type PackagingType = "biodegradable" | "compostable" | "reutilizable";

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
