import { apiFetch } from "@/shared/lib/api";
import { useRemoteData, type RemoteData } from "@/shared/lib/useRemoteData";
import type { Zone } from "@/shared/types/zone";

interface ZoneApiResponse {
  id: number;
  nombre: string;
}

let pending: Promise<Zone[]> | null = null;

/** Delivery zones (`GET /users/zones`, public), loaded once per page load. */
export function getZones(): Promise<Zone[]> {
  pending ??= apiFetch<ZoneApiResponse[]>("/users/zones")
    .then((zones) => zones.map(({ id, nombre }) => ({ id, name: nombre })))
    .catch((error) => {
      pending = null;
      throw error;
    });
  return pending;
}

/** Forgets the loaded zones, so the next read sees the admin's changes. */
export function forgetZones() {
  pending = null;
}

export function useZones(): RemoteData<Zone[]> {
  return useRemoteData(getZones, "zones");
}
