import type { Customer, Dish, EcoMaterial, RestaurantProfile } from "../types";

// TODO: replace with the restaurant services when the backend endpoints are ready.

export const mockRestaurantProfile: RestaurantProfile = {
  name: "Verde Oliva",
  address: "Av. Cabildo 1500, Belgrano",
};

export const mockMaterials: EcoMaterial[] = [
  { id: 21, name: "Bowl compostable 750 ml", type: "Envase compostable", supplier: "BioPack Argentina", stock: 840, minStock: 200 },
  { id: 22, name: "Bolsa de papel kraft", type: "Bolsa reciclada", supplier: "Papel Vivo", stock: 120, minStock: 150 },
  { id: 23, name: "Cubiertos de bambú", type: "Cubiertos compostables", supplier: "BioPack Argentina", stock: 1260, minStock: 300 },
  { id: 24, name: "Vaso PLA 350 ml", type: "Vaso compostable", supplier: "Circular BA", stock: 0, minStock: 100 },
  { id: 25, name: "Caja de cartón para wraps", type: "Envase compostable", supplier: "Papel Vivo", stock: 410, minStock: 150 },
];

export const mockDishes: Dish[] = [
  { id: 11, name: "Bowl de estación", category: "Principal", price: 8700, ecoPoints: 30, materialId: 21, available: true },
  { id: 12, name: "Hamburguesa de lentejas", category: "Principal", price: 9800, ecoPoints: 28, materialId: 25, available: true },
  { id: 13, name: "Wrap de falafel", category: "Principal", price: 7600, ecoPoints: 24, materialId: 25, available: true },
  { id: 14, name: "Ensalada tibia de quinoa", category: "Entrada", price: 8200, ecoPoints: 26, materialId: 21, available: false },
  { id: 15, name: "Brownie de algarroba", category: "Postre", price: 3100, ecoPoints: 10, materialId: null, available: true },
  { id: 16, name: "Limonada de jengibre", category: "Bebida", price: 2900, ecoPoints: 8, materialId: 24, available: true },
];

export const mockCustomers: Customer[] = [
  { id: 31, name: "Camila Rojas", email: "camila.rojas@email.com", zone: "Belgrano", orders: 24, totalSpent: 268400, co2SavedKg: 2.4, firstOrderAt: "2026-03-12", lastOrderAt: "2026-11-30" },
  { id: 32, name: "Mateo Fernández", email: "mateo.f@email.com", zone: "Palermo", orders: 18, totalSpent: 172900, co2SavedKg: 1.8, firstOrderAt: "2026-04-03", lastOrderAt: "2026-11-30" },
  { id: 33, name: "Lucía Benítez", email: "lucia.b@email.com", zone: "Recoleta", orders: 15, totalSpent: 151300, co2SavedKg: 1.6, firstOrderAt: "2026-05-21", lastOrderAt: "2026-11-29" },
  { id: 34, name: "Joaquín Paz", email: "joaquin.p@email.com", zone: "Belgrano", orders: 11, totalSpent: 98700, co2SavedKg: 1.2, firstOrderAt: "2026-06-08", lastOrderAt: "2026-11-27" },
  { id: 35, name: "Valentina Suárez", email: "vale.suarez@email.com", zone: "Palermo", orders: 3, totalSpent: 41200, co2SavedKg: 0.4, firstOrderAt: "2026-11-09", lastOrderAt: "2026-11-30" },
  { id: 36, name: "Tomás Aguirre", email: "tomas.aguirre@email.com", zone: "Belgrano", orders: 1, totalSpent: 7600, co2SavedKg: 0.1, firstOrderAt: "2026-11-30", lastOrderAt: "2026-11-30" },
];
