"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/shared/lib/api";
import { formatMoney } from "@/shared/lib/format";
import { useRemoteData } from "@/shared/lib/useRemoteData";
import {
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
  IconCompostBox,
  IconDash,
  IconDish,
  IconEdit,
  IconPlus,
  IconReceipt,
} from "@/shared/ui/icons";
import { AvailabilityToggle } from "../components/AvailabilityToggle";
import { DishFormDialog } from "../components/DishFormDialog";
import {
  createDish,
  getDishOptions,
  getMyDishes,
  setDishActive,
  updateDish,
} from "../services/restaurantService";
import type { DishValues, PortalDish } from "../types";

type StatusFilter = "all" | "active" | "inactive";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
];

/** `undefined` = form closed, `null` = creating, PortalDish = editing. */
type FormState = PortalDish | null | undefined;

export function DishesPage() {
  const dishesData = useRemoteData(getMyDishes, "my-dishes");
  const optionsData = useRemoteData(getDishOptions, "dish-options");
  const dishes = useMemo(() => dishesData.data ?? [], [dishesData.data]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [formDish, setFormDish] = useState<FormState>(undefined);
  const [saving, setSaving] = useState(false);
  // Status changes made here, shown until the list loads again.
  const [toggled, setToggled] = useState<Record<number, boolean>>({});
  const [togglingId, setTogglingId] = useState<number | null>(null);

  const rows = useMemo(
    () =>
      dishes.map((dish) =>
        dish.id in toggled ? { ...dish, active: toggled[dish.id] } : dish,
      ),
    [dishes, toggled],
  );

  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "Todas las categorías" },
      ...(optionsData.data?.categories ?? []).map((option) => ({
        value: String(option.id),
        label: option.name,
      })),
    ],
    [optionsData.data],
  );

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return rows.filter(
      (dish) =>
        dish.name.toLowerCase().includes(search) &&
        (category === "all" || String(dish.categoryId) === category) &&
        (status === "all" || dish.active === (status === "active")),
    );
  }, [rows, query, category, status]);

  const activeCount = rows.filter((dish) => dish.active).length;
  const averagePrice =
    rows.length > 0
      ? rows.reduce((sum, dish) => sum + dish.price, 0) / rows.length
      : 0;

  function openForm(dish: PortalDish | null) {
    if (dishesData.error) {
      toast.error(dishesData.error);
      return;
    }
    if (!optionsData.data) {
      toast.error(
        optionsData.error ?? "Esperá a que carguen las categorías y envases",
      );
      return;
    }
    if (dish && !dish.active) {
      toast.info("Activá el platillo para poder editarlo");
      return;
    }
    setFormDish(dish);
  }

  async function saveDish(values: DishValues) {
    setSaving(true);
    try {
      if (formDish) {
        await updateDish(formDish.id, values);
        toast.success("Platillo actualizado");
      } else {
        await createDish(values);
        toast.success("Platillo agregado al menú");
      }
      setFormDish(undefined);
      setToggled({});
      dishesData.reload();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(dish: PortalDish, active: boolean) {
    if (togglingId !== null) return;
    setTogglingId(dish.id);
    try {
      await setDishActive(dish.id, active);
      setToggled((current) => ({ ...current, [dish.id]: active }));
      toast.success(
        active
          ? `${dish.name} vuelve a estar en tu menú`
          : `${dish.name} ya no se muestra en tu menú`,
      );
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setTogglingId(null);
    }
  }

  const columns: Column<PortalDish>[] = [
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
      key: "packaging",
      header: "Envase",
      cell: (dish) => (
        <span className="inline-flex items-center gap-1 text-eco-fg">
          <IconCompostBox size={16} />
          {dish.packagingType}
        </span>
      ),
    },
    {
      key: "active",
      header: "Estado",
      cell: (dish) => (
        <AvailabilityToggle
          checked={dish.active}
          label={`${dish.name} activo en el menú`}
          disabled={togglingId === dish.id}
          onChange={(value) => void toggleActive(dish, value)}
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestión del catálogo"
        title="Platillos"
        description="Controlá tu menú y tus precios. Los platillos inactivos no se muestran a los clientes."
        action={
          <button
            type="button"
            className={dashboardButton.primary}
            onClick={() => openForm(null)}
          >
            <IconPlus size={18} />
            Agregar platillo
          </button>
        }
      />

      <StatGrid>
        <StatCard
          label="Platillos cargados"
          value={rows.length}
          icon={<IconDish />}
        />
        <StatCard label="Activos" value={activeCount} icon={<IconCheck />} />
        <StatCard
          label="Inactivos"
          value={rows.length - activeCount}
          hint="No se muestran en el menú"
          icon={<IconDash />}
        />
        <StatCard
          label="Precio promedio"
          value={formatMoney(Math.round(averagePrice))}
          icon={<IconReceipt />}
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
          label="Filtrar por estado"
          value={status}
          options={statusOptions}
          onChange={setStatus}
        />
      </Toolbar>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowId={(dish) => dish.id}
        emptyMessage={
          dishesData.loading
            ? "Cargando platillos…"
            : (dishesData.error ??
              (rows.length === 0
                ? "Todavía no cargaste platillos."
                : "No encontramos platillos con esos filtros."))
        }
        footer={`${filtered.length} de ${rows.length} platillos`}
        mobileTitle={(dish) => (
          <EntityCell
            icon={<IconDish size={18} />}
            title={dish.name}
            subtitle={dish.category}
          />
        )}
        actions={(dish) => (
          <RowActionButton
            icon={<IconEdit size={18} />}
            label={`Editar ${dish.name}`}
            title={dish.active ? "Editar" : "Activalo para editarlo"}
            onClick={() => openForm(dish)}
          />
        )}
      />

      {formDish !== undefined && optionsData.data && (
        <DishFormDialog
          key={formDish?.id ?? "new"}
          open
          dish={formDish}
          options={optionsData.data}
          saving={saving}
          onClose={() => setFormDish(undefined)}
          onSave={(values) => void saveDish(values)}
        />
      )}
    </div>
  );
}
