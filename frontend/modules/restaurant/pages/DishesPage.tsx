"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { formatMoney } from "@/shared/lib/format";
import {
  ConfirmDialog,
  DataTable,
  EntityCell,
  PageHeader,
  RowActionButton,
  SearchField,
  SelectFilter,
  StatCard,
  StatGrid,
  Toolbar,
  dashboardButton,
  type Column,
} from "@/shared/ui/dashboard";
import {
  IconCheck,
  IconDash,
  IconDish,
  IconEdit,
  IconLeaf,
  IconPlus,
  IconTrash,
} from "@/shared/ui/icons";
import { AvailabilityToggle } from "../components/AvailabilityToggle";
import { DishFormDialog, dishCategories } from "../components/DishFormDialog";
import { MOCK_PORTAL_RESTAURANT_ID } from "@/shared/mocks/restaurants";
import { useDishesStore, type DishValues } from "@/shared/stores";
import type { Dish, DishCategory } from "@/shared/types/dish";
import { useMaterials } from "../lib/dashboardStore";

type AvailabilityFilter = "all" | "available" | "soldOut";
type CategoryFilter = DishCategory | "all";

const availabilityOptions: { value: AvailabilityFilter; label: string }[] = [
  { value: "all", label: "Toda la disponibilidad" },
  { value: "available", label: "Disponibles" },
  { value: "soldOut", label: "Agotados" },
];

const categoryOptions: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "Todas las categorías" },
  ...dishCategories.map((category) => ({ value: category, label: category })),
];

/** `undefined` = form closed, `null` = creating, Dish = editing. */
type FormState = Dish | null | undefined;

export function DishesPage() {
  const allDishes = useDishesStore((state) => state.dishes);
  const addDish = useDishesStore((state) => state.addDish);
  const updateDish = useDishesStore((state) => state.updateDish);
  const setDishAvailability = useDishesStore((state) => state.setAvailability);
  const removeDish = useDishesStore((state) => state.removeDish);
  const [materials] = useMaterials();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [availability, setAvailability] = useState<AvailabilityFilter>("all");
  const [formDish, setFormDish] = useState<FormState>(undefined);
  const [deleting, setDeleting] = useState<Dish | null>(null);

  const materialName = (id: number | null) =>
    materials.find((material) => material.id === id)?.name;

  const dishes = useMemo(
    () =>
      allDishes.filter(
        (dish) => dish.restaurantId === MOCK_PORTAL_RESTAURANT_ID,
      ),
    [allDishes],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return dishes.filter(
      (dish) =>
        dish.name.toLowerCase().includes(search) &&
        (category === "all" || dish.category === category) &&
        (availability === "all" ||
          dish.available === (availability === "available")),
    );
  }, [dishes, query, category, availability]);

  const availableCount = dishes.filter((dish) => dish.available).length;
  const withPackaging = dishes.filter(
    (dish) => dish.materialId !== null,
  ).length;

  function saveDish(values: DishValues) {
    if (formDish) {
      updateDish(formDish.id, values);
      toast.success("Platillo actualizado");
    } else {
      addDish(MOCK_PORTAL_RESTAURANT_ID, values);
      toast.success("Platillo agregado al menú");
    }
    setFormDish(undefined);
  }

  function toggleAvailability(dish: Dish, available: boolean) {
    setDishAvailability(dish.id, available);
    toast.success(
      `${dish.name}: ${available ? "disponible" : "marcado como agotado"}`,
    );
  }

  function confirmDelete() {
    if (!deleting) return;
    removeDish(deleting.id);
    toast.success(`${deleting.name} eliminado del menú`);
    setDeleting(null);
  }

  const columns: Column<Dish>[] = [
    {
      key: "name",
      header: "Platillo",
      hideOnMobile: true,
      cell: (dish) => (
        <EntityCell
          icon={<IconDish size={18} />}
          title={dish.name}
          subtitle={dish.category}
        />
      ),
    },
    {
      key: "price",
      header: "Precio",
      cell: (dish) => (
        <span className="font-semibold">{formatMoney(dish.price)}</span>
      ),
    },
    {
      key: "points",
      header: "Eco-puntos",
      cell: (dish) => (
        <span className="inline-flex items-center gap-1 text-eco-fg">
          <IconLeaf size={16} />
          {dish.ecoPoints} pts
        </span>
      ),
    },
    {
      key: "material",
      header: "Empaque",
      cell: (dish) =>
        materialName(dish.materialId) ?? (
          <span className="text-ink-3">Sin empaque</span>
        ),
    },
    {
      key: "available",
      header: "Disponibilidad",
      cell: (dish) => (
        <AvailabilityToggle
          checked={dish.available}
          label={`Disponibilidad de ${dish.name}`}
          onChange={(value) => toggleAvailability(dish, value)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestión del catálogo"
        title="Platillos"
        description="Controlá tu menú, precios y disponibilidad."
        action={
          <button
            type="button"
            className={dashboardButton.primary}
            onClick={() => setFormDish(null)}
          >
            <IconPlus size={18} />
            Agregar platillo
          </button>
        }
      />

      <StatGrid>
        <StatCard
          label="Platillos en el menú"
          value={dishes.length}
          icon={<IconDish />}
        />
        <StatCard
          label="Disponibles"
          value={availableCount}
          icon={<IconCheck />}
        />
        <StatCard
          label="Agotados"
          value={dishes.length - availableCount}
          icon={<IconDash />}
          emphasis={dishes.length - availableCount > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Con empaque eco"
          value={`${withPackaging}/${dishes.length}`}
          icon={<IconLeaf />}
        />
      </StatGrid>

      <Toolbar>
        <SearchField
          label="Buscar platillos"
          placeholder="Buscar platillo"
          value={query}
          onChange={setQuery}
        />
        <SelectFilter
          label="Filtrar por categoría"
          value={category}
          options={categoryOptions}
          onChange={setCategory}
        />
        <SelectFilter
          label="Filtrar por disponibilidad"
          value={availability}
          options={availabilityOptions}
          onChange={setAvailability}
        />
      </Toolbar>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowId={(dish) => dish.id}
        emptyMessage={
          dishes.length === 0
            ? "Todavía no cargaste platillos."
            : "No encontramos platillos con esos filtros."
        }
        footer={`${filtered.length} de ${dishes.length} platillos`}
        mobileTitle={(dish) => (
          <EntityCell
            icon={<IconDish size={18} />}
            title={dish.name}
            subtitle={dish.category}
          />
        )}
        actions={(dish) => (
          <>
            <RowActionButton
              icon={<IconEdit size={18} />}
              label={`Editar ${dish.name}`}
              title="Editar"
              onClick={() => setFormDish(dish)}
            />
            <RowActionButton
              icon={<IconTrash size={18} />}
              label={`Eliminar ${dish.name}`}
              title="Eliminar"
              tone="danger"
              onClick={() => setDeleting(dish)}
            />
          </>
        )}
      />

      {formDish !== undefined && (
        <DishFormDialog
          key={formDish?.id ?? "new"}
          open
          dish={formDish}
          materials={materials}
          onClose={() => setFormDish(undefined)}
          onSave={saveDish}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={`¿Eliminar "${deleting?.name ?? ""}"?`}
        description="El platillo dejará de aparecer en tu menú. Esta acción no se puede deshacer."
        confirmText="Sí, eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
