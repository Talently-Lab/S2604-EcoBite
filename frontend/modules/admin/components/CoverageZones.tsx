"use client";

import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ApiError, apiErrorMessage } from "@/shared/lib/api";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import {
  ConfirmDialog,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import { IconClose, IconPin, IconPlus } from "@/shared/ui/icons";
import {
  createCoverageZone,
  deleteCoverageZone,
  getAdminRestaurants,
  getCoverageZones,
} from "../services/adminService";
import type { CoverageZone } from "../types";

const NAME_MAX = 100;

/** Message when the backend can't delete a zone. */
function deleteErrorMessage(error: unknown) {
  // TODO(back): a zone used by orders fails with 500 (foreign key of `pedidos`).
  if (error instanceof ApiError && error.status === 500)
    return "No pudimos quitar la zona. Si ya tiene pedidos, no se puede borrar.";
  return apiErrorMessage(error);
}

/** Zones are saved right away (no draft), each change shows a toast. */
export function CoverageZones() {
  const zonesData = useRemoteData(getCoverageZones, "admin-zones");
  const restaurantsData = useRemoteData(getAdminRestaurants, "admin-restaurants");
  const zones = zonesData.data ?? [];
  const inputId = useId();

  const [newZone, setNewZone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<CoverageZone | null>(null);
  const [saving, setSaving] = useState(false);

  const restaurantsIn = (zone: string) =>
    (restaurantsData.data ?? []).filter((restaurant) => restaurant.zone === zone)
      .length;

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const zone = newZone.trim().replace(/\s+/g, " ");
    if (!zone) {
      setError("Escribí el nombre del barrio");
      return;
    }
    if (zone.length > NAME_MAX) {
      setError(`Usá ${NAME_MAX} caracteres o menos`);
      return;
    }
    if (zones.some((item) => item.name.toLowerCase() === zone.toLowerCase())) {
      setError(`${zone} ya está en la cobertura`);
      return;
    }
    setSaving(true);
    try {
      await createCoverageZone(zone);
      setNewZone("");
      setError(null);
      toast.success(`${zone} agregado a la cobertura`);
      zonesData.reload();
    } catch (error) {
      setError(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function remove(zone: CoverageZone) {
    if (saving) return;
    setSaving(true);
    try {
      await deleteCoverageZone(zone.id);
      toast.success(`${zone.name} quitado de la cobertura`);
      zonesData.reload();
      restaurantsData.reload();
    } catch (error) {
      toast.error(deleteErrorMessage(error));
    } finally {
      setSaving(false);
      setRemoving(null);
    }
  }

  function requestRemove(zone: CoverageZone) {
    // Ask only when restaurants would be left without a zone.
    if (restaurantsIn(zone.name) > 0) setRemoving(zone);
    else void remove(zone);
  }

  const removingCount = removing ? restaurantsIn(removing.name) : 0;

  return (
    <div className="flex flex-col gap-5 px-4 py-5 sm:px-5">
      {zonesData.data === null ? (
        <p className="px-4 py-6 text-center text-body-small text-ink-3">
          {zonesData.error ?? "Cargando zonas…"}
        </p>
      ) : zones.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-soft px-4 py-6 text-center text-body-small text-ink-3">
          No hay zonas de cobertura. Sin zonas los clientes no pueden hacer
          pedidos.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {zones.map((zone) => {
            const count = restaurantsIn(zone.name);
            return (
              <li
                key={zone.id}
                className="flex items-center gap-2 rounded-pill border border-line-soft bg-sage py-1 pr-1 pl-3 text-body-small text-ink"
              >
                <IconPin size={16} className="text-eco-700" />
                <span>{zone.name}</span>
                {restaurantsData.data && (
                  <span className="text-footer font-normal text-ink-3">
                    {count} {count === 1 ? "local" : "locales"}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => requestRemove(zone)}
                  disabled={saving}
                  aria-label={`Quitar ${zone.name}`}
                  title="Quitar zona"
                  className="inline-flex size-8 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-danger-bg hover:text-danger focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
                >
                  <IconClose size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form
        noValidate
        onSubmit={(event) => void handleAdd(event)}
        className="flex flex-col gap-2 sm:flex-row sm:items-start"
      >
        <div className="flex-1 sm:max-w-sm">
          <label htmlFor={inputId} className="sr-only">
            Nuevo barrio
          </label>
          <input
            id={inputId}
            value={newZone}
            maxLength={NAME_MAX}
            placeholder="Ej.: Villa Crespo"
            onChange={(event) => {
              setNewZone(event.target.value);
              if (error) setError(null);
            }}
            className={fieldControlClasses}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${inputId}-error` : undefined}
          />
          {error && (
            <p
              id={`${inputId}-error`}
              className="mt-1.5 text-footer text-danger"
            >
              {error}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={saving}
          className={`${dashboardButton.outline} h-11 max-sm:w-full`}
        >
          <IconPlus size={18} />
          Agregar zona
        </button>
      </form>

      <ConfirmDialog
        open={removing !== null}
        title={`¿Quitar "${removing?.name ?? ""}" de la cobertura?`}
        description={`Hay ${removingCount} ${removingCount === 1 ? "restaurante" : "restaurantes"} en esa zona. Siguen registrados, pero quedan sin zona hasta que elijan otra en su perfil.`}
        confirmText="Sí, quitar"
        onConfirm={() => removing && void remove(removing)}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
