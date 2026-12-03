import type { PackagingType } from "./dish";

/** A product in the cart. Lines of several restaurants can live together. */
export interface CartLine {
  productId: number;
  restaurantId: number;
  restaurantName: string;
  name: string;
  unitPrice: number;
  quantity: number;
  packagingType: PackagingType | null;
}
