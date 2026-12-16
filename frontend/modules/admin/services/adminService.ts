import { apiFetch } from "@/shared/lib/api";
import { badgeApiValues, parseBadges } from "@/shared/lib/badges";
import { forgetZones } from "@/shared/services/zonesService";
import type { SustainabilityBadge } from "@/shared/types/restaurant";
import type {
  AdminRestaurant,
  CoverageZone,
  PlatformMetrics,
  RestaurantCategory,
} from "../types";

/** Raw restaurant of `GET /admin/restaurants` (fields the admin uses). */
interface AdminRestaurantApiResponse {
  id: number;
  nombre: string;
  direccion: string | null;
  email_contacto: string | null;
  categoria_restaurante_id: number | null;
  zona: string | null;
  activo: boolean | number;
  badge_sustentabilidad: unknown;
  cantidad_pedidos: number | string;
  co2_total_ahorrado: number | string;
  created_at: string;
}

interface NamedApiResponse {
  id: number;
  nombre: string;
}

interface MetricsApiResponse {
  metricas: {
    ventas_mes: number;
    pedidos_mes: number;
    co2_ahorrado_mes: number;
  };
}

function toAdminRestaurant(data: AdminRestaurantApiResponse): AdminRestaurant {
  return {
    id: data.id,
    name: data.nombre,
    contactEmail: data.email_contacto ?? "",
    address: data.direccion ?? "",
    categoryId: data.categoria_restaurante_id,
    zone: data.zona ?? "",
    active: Boolean(data.activo),
    badges: parseBadges(data.badge_sustentabilidad),
    orders: Number(data.cantidad_pedidos) || 0,
    co2SavedKg: Number(data.co2_total_ahorrado) || 0,
    joinedAt: data.created_at,
  };
}

const toNamed = ({ id, nombre }: NamedApiResponse) => ({ id, name: nombre });

/** Every restaurant, active and inactive, newest first. */
export async function getAdminRestaurants(): Promise<AdminRestaurant[]> {
  const data = await apiFetch<{ restaurantes: AdminRestaurantApiResponse[] }>(
    "/admin/restaurants",
  );
  return data.restaurantes.map(toAdminRestaurant);
}

export async function getRestaurantCategories(): Promise<RestaurantCategory[]> {
  const data = await apiFetch<{ categorias: NamedApiResponse[] }>(
    "/admin/categories",
  );
  return data.categorias.map(toNamed);
}

export async function setRestaurantActive(
  id: number,
  active: boolean,
): Promise<void> {
  await apiFetch(`/admin/restaurants/${id}/changeStatus`, {
    method: "PATCH",
    body: { activo: active },
    fallbackError: "No pudimos cambiar el estado del restaurante",
  });
}

/** Replaces the restaurant's badges. An empty list removes them all. */
export async function setRestaurantBadges(
  id: number,
  badges: SustainabilityBadge[],
): Promise<void> {
  await apiFetch(`/admin/restaurants/${id}/badge`, {
    method: "PATCH",
    body: {
      badge_sustentabilidad:
        badges.length > 0 ? badges.map((badge) => badgeApiValues[badge]) : null,
    },
    fallbackError: "No pudimos guardar las insignias",
  });
}

/** Assigns a category, or removes it with `null`. */
export async function setRestaurantCategory(
  id: number,
  categoryId: number | null,
): Promise<void> {
  await apiFetch(`/admin/restaurants/${id}/category`, {
    method: categoryId === null ? "DELETE" : "PATCH",
    body:
      categoryId === null ? undefined : { categoria_restaurante_id: categoryId },
    fallbackError: "No pudimos guardar la categoría",
  });
}

export async function getPlatformMetrics(): Promise<PlatformMetrics> {
  const { metricas } = await apiFetch<MetricsApiResponse>("/admin/metrics");
  return {
    monthlySales: Number(metricas.ventas_mes) || 0,
    monthlyOrders: Number(metricas.pedidos_mes) || 0,
    co2SavedKg: Number(metricas.co2_ahorrado_mes) || 0,
  };
}

export async function getCoverageZones(): Promise<CoverageZone[]> {
  const data = await apiFetch<{ zonas: NamedApiResponse[] }>("/admin/zones");
  return data.zonas.map(toNamed);
}

export async function createCoverageZone(name: string): Promise<void> {
  await apiFetch("/admin/zones", {
    method: "POST",
    body: { nombre: name },
    fallbackError: "No pudimos agregar la zona",
  });
  forgetZones();
}

export async function deleteCoverageZone(id: number): Promise<void> {
  await apiFetch(`/admin/zones/${id}`, {
    method: "DELETE",
    fallbackError: "No pudimos quitar la zona",
  });
  forgetZones();
}
