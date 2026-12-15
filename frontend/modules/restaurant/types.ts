export type SortOption = "name" | "open";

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
