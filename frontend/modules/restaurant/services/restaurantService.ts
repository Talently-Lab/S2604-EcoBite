import { apiFetch } from "@/shared/lib/api";

/** Raw response of `GET /restaurants/me` (only the fields the portal uses). */
interface MyRestaurantApiResponse {
  restaurante: { id: number; nombre: string };
}

/** Name of the logged-in restaurant, from the database. */
export async function getMyRestaurantName(): Promise<string> {
  const data = await apiFetch<MyRestaurantApiResponse>("/restaurants/me");
  return data.restaurante.nombre;
}
