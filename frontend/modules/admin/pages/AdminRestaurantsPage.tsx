"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/shared/lib/api";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import {
  ConfirmDialog,
  DataTable,
  PageHeader,
  SearchField,
  SelectFilter,
  Toolbar,
} from "@/shared/ui/dashboard";
import {
  RestaurantNameCell,
  getRestaurantColumns,
} from "../components/restaurantColumns";
import { RestaurantRowActions } from "../components/RestaurantRowActions";
import {
  RestaurantSettingsDialog,
  type RestaurantSettings,
} from "../components/RestaurantSettingsDialog";
import {
  countActive,
  restaurantStatusConfig,
  restaurantStatuses,
  statusOf,
  type RestaurantStatus,
} from "../lib/restaurants";
import {
  getAdminRestaurants,
  getRestaurantCategories,
  setRestaurantActive,
  setRestaurantBadges,
  setRestaurantCategory,
} from "../services/adminService";
import type { AdminRestaurant } from "../types";

type StatusFilter = RestaurantStatus | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  ...restaurantStatuses.map((value) => ({
    value,
    label: restaurantStatusConfig[value].label,
  })),
];

const NO_ZONE = "none";

const sameBadges = (a: string[], b: string[]) =>
  a.length === b.length && a.every((badge) => b.includes(badge));

export function AdminRestaurantsPage() {
  const restaurantsData = useRemoteData(getAdminRestaurants, "admin-restaurants");
  const categoriesData = useRemoteData(
    getRestaurantCategories,
    "admin-categories",
  );
  const restaurants = useMemo(
    () => restaurantsData.data ?? [],
    [restaurantsData.data],
  );

  const [query, setQuery] = useState("");
  const [status, setStatusFilter] = useState<StatusFilter>("all");
  const [zone, setZone] = useState("all");
  const [editing, setEditing] = useState<AdminRestaurant | null>(null);
  const [deactivating, setDeactivating] = useState<AdminRestaurant | null>(
    null,
  );
  const [saving, setSaving] = useState(false);

  const categoryName = useMemo(() => {
    const names = new Map(
      (categoriesData.data ?? []).map((category) => [category.id, category.name]),
    );
    return (restaurant: AdminRestaurant) =>
      restaurant.categoryId === null
        ? ""
        : (names.get(restaurant.categoryId) ?? "");
  }, [categoriesData.data]);

  const zoneOptions = useMemo(() => {
    const zones = new Set(
      restaurants.map((restaurant) => restaurant.zone).filter(Boolean),
    );
    return [
      { value: "all", label: "Todas las zonas" },
      ...[...zones].sort().map((value) => ({ value, label: value })),
      { value: NO_ZONE, label: "Sin zona" },
    ];
  }, [restaurants]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return restaurants.filter(
      (restaurant) =>
        `${restaurant.name} ${categoryName(restaurant)} ${restaurant.contactEmail}`
          .toLowerCase()
          .includes(search) &&
        (status === "all" || statusOf(restaurant) === status) &&
        (zone === "all" ||
          (zone === NO_ZONE ? !restaurant.zone : restaurant.zone === zone)),
    );
  }, [restaurants, query, status, zone, categoryName]);

  async function run(action: () => Promise<void>, success: string) {
    setSaving(true);
    try {
      await action();
      toast.success(success);
      restaurantsData.reload();
      return true;
    } catch (error) {
      toast.error(apiErrorMessage(error));
      restaurantsData.reload();
      return false;
    } finally {
      setSaving(false);
    }
  }

  function activate(restaurant: AdminRestaurant) {
    if (saving) return;
    void run(
      () => setRestaurantActive(restaurant.id, true),
      `${restaurant.name} activado`,
    );
  }

  async function confirmDeactivate() {
    if (!deactivating || saving) return;
    const { id, name } = deactivating;
    await run(() => setRestaurantActive(id, false), `${name} desactivado`);
    setDeactivating(null);
  }

  async function saveSettings(values: RestaurantSettings) {
    if (!editing) return;
    const restaurant = editing;
    const changes: (() => Promise<void>)[] = [];
    if (values.categoryId !== restaurant.categoryId)
      changes.push(() => setRestaurantCategory(restaurant.id, values.categoryId));
    if (!sameBadges(values.badges, restaurant.badges))
      changes.push(() => setRestaurantBadges(restaurant.id, values.badges));
    if (changes.length === 0) {
      setEditing(null);
      return;
    }
    const saved = await run(
      async () => {
        for (const change of changes) await change();
      },
      `${restaurant.name} actualizado`,
    );
    if (saved) setEditing(null);
  }

  const columns = useMemo(
    () => getRestaurantColumns(categoryName),
    [categoryName],
  );

  const inactiveCount = restaurants.length - countActive(restaurants);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Supervisión"
        title="Restaurantes"
        description={
          inactiveCount > 0
            ? `Activá o desactivá los locales y asignales categoría e insignias. Hay ${inactiveCount} ${inactiveCount === 1 ? "restaurante inactivo" : "restaurantes inactivos"}.`
            : "Activá o desactivá los locales y asignales categoría e insignias."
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
          restaurantsData.loading
            ? "Cargando restaurantes…"
            : (restaurantsData.error ??
              (restaurants.length === 0
                ? "Todavía no hay restaurantes en la plataforma."
                : "No encontramos restaurantes con esos filtros."))
        }
        footer={`${filtered.length} de ${restaurants.length} restaurantes`}
        mobileTitle={(restaurant) => (
          <RestaurantNameCell
            restaurant={restaurant}
            category={categoryName(restaurant)}
          />
        )}
        actions={(restaurant) => (
          <RestaurantRowActions
            restaurant={restaurant}
            onActivate={activate}
            onDeactivate={setDeactivating}
            onEdit={(item) => {
              if (!categoriesData.data) {
                toast.error(
                  categoriesData.error ?? "Esperá a que carguen las categorías",
                );
                return;
              }
              setEditing(item);
            }}
          />
        )}
      />

      {editing && categoriesData.data && (
        <RestaurantSettingsDialog
          key={editing.id}
          restaurant={editing}
          categories={categoriesData.data}
          saving={saving}
          onClose={() => setEditing(null)}
          onSave={(values) => void saveSettings(values)}
        />
      )}

      <ConfirmDialog
        open={deactivating !== null}
        title={`¿Desactivar "${deactivating?.name ?? ""}"?`}
        description="Deja de aparecer para los clientes, no recibe pedidos nuevos y no puede entrar a su portal. Podés activarlo cuando quieras."
        confirmText="Sí, desactivar"
        onConfirm={() => void confirmDeactivate()}
        onCancel={() => setDeactivating(null)}
      />
    </div>
  );
}
