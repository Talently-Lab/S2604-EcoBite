import { ApiError, apiFetch } from "@/shared/lib/api";
import { useRemoteData, type RemoteData } from "@/shared/lib/useRemoteData";
import type { Zone } from "@/shared/types/zone";

interface ZoneApiResponse {
  id: number;
  nombre: string;
}

/**
 * TODO(back): remove once `GET /zones` exists (pending-back 3.6). Same ids
 * and names as `zonas_cobertura`, so `POST /orders` accepts them.
 */
const FALLBACK_ZONES: Zone[] = [
  { id: 1, name: "Palermo" },
  { id: 2, name: "Recoleta" },
  { id: 3, name: "Belgrano" },
];

let pending: Promise<Zone[]> | null = null;

/**
 * Delivery zones, loaded once per page load.
 *
 * `GET /zones` doesn't exist yet: only `GET /admin/zones`, which needs the
 * admin role. Until the backend adds it, a 404 falls back to the fixed zones
 * so the checkout isn't blocked.
 */
export function getZones(): Promise<Zone[]> {
  pending ??= apiFetch<ZoneApiResponse[]>("/zones")
    .then((zones) => zones.map(({ id, nombre }) => ({ id, name: nombre })))
    .catch((error) => {
      if (error instanceof ApiError && error.status === 404)
        return FALLBACK_ZONES;
      pending = null;
      throw error;
    });
  return pending;
}

export function useZones(): RemoteData<Zone[]> {
  return useRemoteData(getZones, "zones");
}
