/** Packaging of a product: name of its `tipos_envase` ("Caja biodegradable"…). */
export type PackagingType = string;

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
  /** `null` = no packaging loaded. */
  packagingType: PackagingType | null;
}
