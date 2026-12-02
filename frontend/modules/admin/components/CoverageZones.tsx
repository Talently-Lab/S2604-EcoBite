"use client";

import { useId, useState, type FormEvent } from "react";
import {
  ConfirmDialog,
  dashboardButton,
  fieldControlClasses,
  useToast,
} from "@/shared/ui/dashboard";
import { IconClose, IconPin, IconPlus } from "@/shared/ui/icons";
import { useRestaurantsStore } from "../stores/restaurantsStore";
import { useSettingsStore } from "../stores/settingsStore";

/** Zones are saved right away (no draft), each change shows a toast. */
export function CoverageZones() {
  const zones = useSettingsStore((state) => state.coverageZones);
  const addZone = useSettingsStore((state) => state.addZone);
  const removeZone = useSettingsStore((state) => state.removeZone);
  const restaurants = useRestaurantsStore((state) => state.restaurants);
  const showToast = useToast();
  const inputId = useId();

  const [newZone, setNewZone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<string | null>(null);

  const restaurantsIn = (zone: string) =>
    restaurants.filter((restaurant) => restaurant.zone === zone).length;

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const zone = newZone.trim().replace(/\s+/g, " ");
    if (!zone) {
      setError("Escribí el nombre del barrio");
      return;
    }
    if (zones.some((item) => item.toLowerCase() === zone.toLowerCase())) {
      setError(`${zone} ya está en la cobertura`);
      return;
    }
    addZone(zone);
    setNewZone("");
    setError(null);
    showToast(`${zone} agregado a la cobertura`);
  }

  function remove(zone: string) {
    removeZone(zone);
    setRemoving(null);
    showToast(`${zone} quitado de la cobertura`);
  }

  function requestRemove(zone: string) {
    // Ask only when restaurants would be left outside coverage.
    if (restaurantsIn(zone) > 0) setRemoving(zone);
    else remove(zone);
  }

  const removingCount = removing ? restaurantsIn(removing) : 0;

  return (
    <div className="flex flex-col gap-5 px-4 py-5 sm:px-5">
      {zones.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-soft px-4 py-6 text-center text-body-small text-ink-3">
          No hay zonas de cobertura. Sin zonas no se pueden dar de alta
          restaurantes nuevos.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {zones.map((zone) => {
            const count = restaurantsIn(zone);
            return (
              <li
                key={zone}
                className="flex items-center gap-2 rounded-pill border border-line-soft bg-sage py-1 pr-1 pl-3 text-body-small text-ink"
              >
                <IconPin size={16} className="text-eco-700" />
                <span>{zone}</span>
                <span className="text-footer font-normal text-ink-3">
                  {count} {count === 1 ? "local" : "locales"}
                </span>
                <button
                  type="button"
                  onClick={() => requestRemove(zone)}
                  aria-label={`Quitar ${zone}`}
                  title="Quitar zona"
                  className="inline-flex size-8 items-center justify-center rounded-full text-ink-2 transition-colors hover:bg-danger-bg hover:text-danger focus-visible:shadow-focus focus-visible:outline-none"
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
        onSubmit={handleAdd}
        className="flex flex-col gap-2 sm:flex-row sm:items-start"
      >
        <div className="flex-1 sm:max-w-sm">
          <label htmlFor={inputId} className="sr-only">
            Nuevo barrio
          </label>
          <input
            id={inputId}
            value={newZone}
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
          className={`${dashboardButton.outline} h-11 max-sm:w-full`}
        >
          <IconPlus size={18} />
          Agregar zona
        </button>
      </form>

      <ConfirmDialog
        open={removing !== null}
        title={`¿Quitar "${removing ?? ""}" de la cobertura?`}
        description={`Hay ${removingCount} ${removingCount === 1 ? "restaurante" : "restaurantes"} en esa zona. Siguen registrados, pero van a figurar fuera de cobertura hasta que les asignes otra zona.`}
        confirmText="Sí, quitar"
        onConfirm={() => removing && remove(removing)}
        onCancel={() => setRemoving(null)}
      />
    </div>
  );
}
