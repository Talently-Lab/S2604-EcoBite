"use client";

import { useMemo, useState } from "react";
import {
  ConfirmDialog,
  DataTable,
  PageHeader,
  SearchField,
  SelectFilter,
  Toolbar,
  dashboardButton,
  useToast,
} from "@/shared/ui/dashboard";
import { IconPlus } from "@/shared/ui/icons";
import { RestaurantFormDialog } from "../components/RestaurantFormDialog";
import {
  RestaurantNameCell,
  getRestaurantColumns,
} from "../components/restaurantColumns";
import { RestaurantRowActions } from "../components/RestaurantRowActions";
import {
  countByStatus,
  restaurantStatusConfig,
  restaurantStatuses,
} from "../lib/restaurants";
import { useRestaurantsStore } from "../stores/restaurantsStore";
import { useSettingsStore } from "../stores/settingsStore";
import type {
  ManagedRestaurant,
  RestaurantFormValues,
  RestaurantStatus,
} from "../types";

type StatusFilter = RestaurantStatus | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  ...restaurantStatuses.map((value) => ({
    value,
    label: restaurantStatusConfig[value].label,
  })),
];

type FormState = ManagedRestaurant | null | undefined;

export function AdminRestaurantsPage() {
  const restaurants = useRestaurantsStore((state) => state.restaurants);
  const addRestaurant = useRestaurantsStore((state) => state.addRestaurant);
  const updateRestaurant = useRestaurantsStore(
    (state) => state.updateRestaurant,
  );
  const setStatus = useRestaurantsStore((state) => state.setStatus);
  const coverageZones = useSettingsStore((state) => state.coverageZones);
  const showToast = useToast();

  const [query, setQuery] = useState("");
  const [status, setStatusFilter] = useState<StatusFilter>("all");
  const [zone, setZone] = useState("all");
  const [formRestaurant, setFormRestaurant] = useState<FormState>(undefined);
  const [suspending, setSuspending] = useState<ManagedRestaurant | null>(null);

  // Zones in use plus coverage zones, so restaurants left outside coverage can still be filtered.
  const zoneOptions = useMemo(() => {
    const zones = new Set([
      ...coverageZones,
      ...restaurants.map((restaurant) => restaurant.zone),
    ]);
    return [
      { value: "all", label: "Todas las zonas" },
      ...[...zones].map((value) => ({ value, label: value })),
    ];
  }, [coverageZones, restaurants]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return restaurants.filter(
      (restaurant) =>
        `${restaurant.name} ${restaurant.category} ${restaurant.contactEmail}`
          .toLowerCase()
          .includes(search) &&
        (status === "all" || restaurant.status === status) &&
        (zone === "all" || restaurant.zone === zone),
    );
  }, [restaurants, query, status, zone]);

  function saveRestaurant(values: RestaurantFormValues) {
    if (formRestaurant) {
      updateRestaurant(formRestaurant.id, values);
      showToast("Restaurante actualizado");
    } else {
      addRestaurant(values);
      showToast(`${values.name} dado de alta`);
    }
    setFormRestaurant(undefined);
  }

  function activate(restaurant: ManagedRestaurant) {
    const wasPending = restaurant.status === "pending";
    setStatus(restaurant.id, "active");
    showToast(
      wasPending
        ? `${restaurant.name} aprobado y dado de alta`
        : `${restaurant.name} reactivado`,
    );
  }

  function confirmSuspend() {
    if (!suspending) return;
    setStatus(suspending.id, "suspended");
    showToast(`${suspending.name} dado de baja`);
    setSuspending(null);
  }

  const columns = useMemo(
    () => getRestaurantColumns(coverageZones),
    [coverageZones],
  );

  const pendingCount = countByStatus(restaurants, "pending");

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Supervisión"
        title="Restaurantes"
        description={
          pendingCount > 0
            ? `Aprobá, suspendé o reactivá los locales de EcoBite. Hay ${pendingCount} ${pendingCount === 1 ? "solicitud pendiente" : "solicitudes pendientes"}.`
            : "Aprobá, suspendé o reactivá los locales de EcoBite."
        }
        action={
          <button
            type="button"
            className={dashboardButton.outline}
            onClick={() => setFormRestaurant(null)}
          >
            <IconPlus size={18} />
            Agregar restaurante
          </button>
        }
      />

      <Toolbar>
        <SearchField
          label="Buscar restaurantes"
          placeholder="Buscar por nombre, categoría o email"
          value={query}
          onChange={setQuery}
        />
        <SelectFilter
          label="Filtrar por estado"
          value={status}
          options={statusOptions}
          onChange={setStatusFilter}
        />
        <SelectFilter
          label="Filtrar por zona"
          value={zone}
          options={zoneOptions}
          onChange={setZone}
        />
      </Toolbar>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowId={(restaurant) => restaurant.id}
        emptyMessage={
          restaurants.length === 0
            ? "Todavía no hay restaurantes en la plataforma."
            : "No encontramos restaurantes con esos filtros."
        }
        footer={`${filtered.length} de ${restaurants.length} restaurantes`}
        mobileTitle={(restaurant) => (
          <RestaurantNameCell restaurant={restaurant} />
        )}
        actions={(restaurant) => (
          <RestaurantRowActions
            restaurant={restaurant}
            onActivate={activate}
            onSuspend={setSuspending}
            onEdit={setFormRestaurant}
          />
        )}
      />

      {formRestaurant !== undefined && (
        <RestaurantFormDialog
          key={formRestaurant?.id ?? "new"}
          open
          restaurant={formRestaurant}
          zones={coverageZones}
          onClose={() => setFormRestaurant(undefined)}
          onSave={saveRestaurant}
        />
      )}

      <ConfirmDialog
        open={suspending !== null}
        title={`¿Suspender "${suspending?.name ?? ""}"?`}
        description="Deja de aparecer para los clientes y no recibe pedidos nuevos. Podés reactivarlo cuando quieras."
        confirmText="Sí, suspender"
        onConfirm={confirmSuspend}
        onCancel={() => setSuspending(null)}
      />
    </div>
  );
}
