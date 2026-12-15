import { ApiError, apiFetch } from "@/shared/lib/api";
import type { MenuDish, PackagingType } from "@/shared/types/dish";
import type {
  Restaurant,
  SustainabilityBadge,
  WeeklySchedule,
} from "@/shared/types/restaurant";

/** One day of `horarios`. `dia_semana`: 0 = Monday … 6 = Sunday. */
interface ScheduleApiResponse {
  dia_semana: number;
  hora_apertura: string | null;
  hora_cierre: string | null;
}

/** Raw restaurant of `GET /restaurants` and `GET /restaurants/:id` (fields the front uses). */
interface RestaurantApiResponse {
  id: number;
  nombre: string;
  descripcion: string | null;
  direccion: string | null;
  imagen_url: string | null;
  categoria: string | null;
  badge_sustentabilidad: string | null;
  co2_total_ahorrado: number | string | null;
  horarios?: ScheduleApiResponse[];
}

/** Raw product of `GET /products/restaurant/:id` (fields the front uses). */
interface ProductApiResponse {
  id: number;
  restaurante_id: number;
  nombre: string;
  descripcion: string | null;
  precio: string | number;
  imagen_url: string | null;
  tipo_envase: string | null;
  categoria: string | null;
}

const badgesByApiValue: Record<string, SustainabilityBadge> = {
  sinemisiones: "sinEmisiones",
  ecofriendly: "ecoFriendly",
  biodegradable: "biodegradable",
};

const apiPackagingTypes = new Set<string>([
  "biodegradable",
  "compostable",
  "reutilizable",
]);

/** `"09:00:00"` → `"09:00"` */
const toTime = (value: string) => value.slice(0, 5);

function toSchedule(days: ScheduleApiResponse[] = []): WeeklySchedule {
  const schedule: WeeklySchedule = Array(7).fill(null);
  for (const day of days) {
    if (day.hora_apertura && day.hora_cierre) {
      schedule[day.dia_semana] = {
        openingTime: toTime(day.hora_apertura),
        closingTime: toTime(day.hora_cierre),
      };
    }
  }
  return schedule;
}

function toRestaurant(data: RestaurantApiResponse): Restaurant {
  return {
    id: data.id,
    name: data.nombre,
    imageUrl: data.imagen_url ?? "",
    cuisine: data.categoria ?? "",
    description: data.descripcion ?? "",
    address: data.direccion ?? "",
    sustainabilityBadge: data.badge_sustentabilidad
      ? (badgesByApiValue[data.badge_sustentabilidad.toLowerCase()] ?? null)
      : null,
    co2SavedKg: Number(data.co2_total_ahorrado) || 0,
    schedule: toSchedule(data.horarios),
  };
}

function toPackagingType(value: string | null): PackagingType | null {
  const type = value?.toLowerCase();
  return type && apiPackagingTypes.has(type) ? (type as PackagingType) : null;
}

function toMenuDish(data: ProductApiResponse): MenuDish {
  return {
    id: data.id,
    restaurantId: data.restaurante_id,
    name: data.nombre,
    description: data.descripcion ?? "",
    category: data.categoria ?? "",
    price: Number(data.precio),
    imageUrl: data.imagen_url ?? "",
    packagingType: toPackagingType(data.tipo_envase),
  };
}

const CACHE_MS = 30_000;
const cache = new Map<string, { at: number; value: Promise<unknown> }>();

/**
 * Shares one request between the components that ask for the same data at
 * once (every purchase card of /account, the cart…), for a few seconds.
 */
function cached<T>(key: string, load: () => Promise<T>): Promise<T> {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.at < CACHE_MS) return entry.value as Promise<T>;
  const value = load().catch((error) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, { at: Date.now(), value });
  return value;
}

/** Active restaurants of the catalog. */
export function getRestaurants(): Promise<Restaurant[]> {
  return cached("restaurants", async () => {
    const data = await apiFetch<RestaurantApiResponse[]>("/restaurants");
    return data.map(toRestaurant);
  });
}

/** An active restaurant, or `null` if it doesn't exist or isn't active. */
export async function getRestaurant(id: string): Promise<Restaurant | null> {
  try {
    const data = await apiFetch<RestaurantApiResponse>(
      `/restaurants/${encodeURIComponent(id)}`,
    );
    return toRestaurant(data);
  } catch (error) {
    // 400 = the id isn't a number.
    if (error instanceof ApiError && [400, 404].includes(error.status)) {
      return null;
    }
    throw error;
  }
}

/**
 * Products a customer can order from a restaurant (only active ones).
 * Uses `/products/restaurant/:id`, which always answers an array (the
 * `/restaurants/:id/menu` shape changes when the menu is empty).
 */
export function getMenu(restaurantId: number): Promise<MenuDish[]> {
  return cached(`menu:${restaurantId}`, async () => {
    const data = await apiFetch<ProductApiResponse[]>(
      `/products/restaurant/${restaurantId}`,
    );
    return data.map(toMenuDish);
  });
}

/** Catalog of some restaurants: whether they're active, their hours and menus. */
export type CatalogSnapshot = {
  /** Active restaurants (all of them, not only the requested ones). */
  restaurants: Restaurant[];
  /** Orderable products of the requested restaurants whose menu loaded. */
  menus: Map<number, MenuDish[]>;
};

export async function getCatalogFor(
  restaurantIds: number[],
): Promise<CatalogSnapshot> {
  const [restaurants, menus] = await Promise.all([
    getRestaurants(),
    Promise.allSettled(restaurantIds.map((id) => getMenu(id))),
  ]);
  const loaded = new Map<number, MenuDish[]>();
  menus.forEach((menu, index) => {
    if (menu.status === "fulfilled") loaded.set(restaurantIds[index], menu.value);
  });
  return { restaurants, menus: loaded };
}
