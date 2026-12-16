import { apiFetch } from "@/shared/lib/api";
import { inactiveRestaurantError } from "@/shared/lib/restaurantAccount";
import {
  toSchedule,
  type ScheduleApiResponse,
} from "@/shared/services/catalogService";
import type { WeeklySchedule } from "@/shared/types/restaurant";
import type {
  DishOptions,
  DishValues,
  Option,
  PortalDish,
  ProfileValues,
  RestaurantProfile,
} from "../types";

/** Raw response of `GET /restaurants/me` (only the fields the portal uses). */
interface MyRestaurantApiResponse {
  restaurante: {
    id: number;
    nombre: string;
    direccion: string | null;
    descripcion: string | null;
    imagen_url: string | null;
  };
}

/** Raw product of `GET /products/mine-products`. */
interface MyProductApiResponse {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number | string;
  imagen_url: string | null;
  tipo_envase_id: number;
  tipo_envase: string;
  categoria_producto_id: number;
  categoria: string;
  activo: boolean | number;
}

interface OptionApiResponse {
  id: number;
  nombre: string;
}

const toOption = ({ id, nombre }: OptionApiResponse): Option => ({
  id,
  name: nombre,
});

function toPortalDish(data: MyProductApiResponse): PortalDish {
  return {
    id: data.id,
    name: data.nombre,
    description: data.descripcion ?? "",
    price: Number(data.precio),
    imageUrl: data.imagen_url ?? "",
    categoryId: data.categoria_producto_id,
    category: data.categoria,
    packagingTypeId: data.tipo_envase_id,
    packagingType: data.tipo_envase,
    active: Boolean(data.activo),
  };
}

/** Profile of the logged-in restaurant, from the database. */
export async function getMyRestaurant(): Promise<RestaurantProfile> {
  const { restaurante } =
    await apiFetch<MyRestaurantApiResponse>("/restaurants/me", {
      notFoundError: inactiveRestaurantError,
    });
  return {
    name: restaurante.nombre,
    address: restaurante.direccion ?? "",
    description: restaurante.descripcion ?? "",
    imageUrl: restaurante.imagen_url ?? "",
  };
}

/**
 * Saves the profile with `PUT /restaurants/me/profile`, sending only what
 * changed. A new address is geocoded by the backend, which rejects it if it
 * can't find it.
 */
export async function saveMyProfile(
  values: ProfileValues,
  saved: RestaurantProfile,
): Promise<void> {
  const body: Record<string, string | number | null> = {};
  if (values.name !== saved.name) body.nombre = values.name;
  if (values.address !== saved.address) body.direccion = values.address;
  if (values.description !== saved.description) {
    body.descripcion = values.description || null;
  }
  if (values.imageUrl !== saved.imageUrl) {
    body.imagen_url = values.imageUrl || null;
  }
  if (values.zoneId !== null) body.zona_id = values.zoneId;
  if (Object.keys(body).length === 0) return;

  await apiFetch("/restaurants/me/profile", {
    method: "PUT",
    body,
    fallbackError: "No pudimos guardar el perfil",
  });
}

/** Opening hours of the logged-in restaurant. */
export async function getMySchedule(): Promise<WeeklySchedule> {
  const data = await apiFetch<ScheduleApiResponse[]>(
    "/restaurants/me/schedule",
    { notFoundError: inactiveRestaurantError },
  );
  return toSchedule(data);
}

/** Replaces the hours of the seven days. A `null` day is closed. */
export async function saveMySchedule(schedule: WeeklySchedule): Promise<void> {
  await apiFetch("/restaurants/me/schedule", {
    method: "PUT",
    body: {
      horarios: schedule.map((hours, day) => ({
        dia_semana: day,
        hora_apertura: hours?.openingTime ?? null,
        hora_cierre: hours?.closingTime ?? null,
      })),
    },
    fallbackError: "No pudimos guardar los horarios",
  });
}

/** Products of the logged-in restaurant, active and inactive, newest first. */
export async function getMyDishes(): Promise<PortalDish[]> {
  const data = await apiFetch<{ productos: MyProductApiResponse[] }>(
    "/products/mine-products",
    { notFoundError: inactiveRestaurantError },
  );
  return data.productos.map(toPortalDish);
}

/** Product categories and packaging types the dish form offers. */
export async function getDishOptions(): Promise<DishOptions> {
  const [categories, packagingTypes] = await Promise.all([
    apiFetch<OptionApiResponse[]>("/products/categories"),
    apiFetch<OptionApiResponse[]>("/products/tipos-envase"),
  ]);
  return {
    categories: categories.map(toOption),
    packagingTypes: packagingTypes.map(toOption),
  };
}

const toProductBody = (values: DishValues) => ({
  nombre: values.name,
  descripcion: values.description || null,
  precio: values.price,
  imagen_url: values.imageUrl || null,
  categoria_producto_id: values.categoryId,
  tipo_envase_id: values.packagingTypeId,
});

export async function createDish(values: DishValues): Promise<void> {
  await apiFetch("/products", {
    method: "POST",
    body: toProductBody(values),
    fallbackError: "No pudimos crear el platillo",
  });
}

/** Only active products can be edited (the backend ignores inactive ones). */
export async function updateDish(id: number, values: DishValues): Promise<void> {
  await apiFetch(`/products/${id}`, {
    method: "PATCH",
    body: toProductBody(values),
    fallbackError: "No pudimos guardar el platillo",
  });
}

export async function setDishActive(id: number, active: boolean): Promise<void> {
  await apiFetch(`/products/${id}/status`, {
    method: "PATCH",
    body: { activo: active },
    fallbackError: "No pudimos cambiar el estado del platillo",
  });
}
