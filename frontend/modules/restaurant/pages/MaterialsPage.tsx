"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { formatNumber } from "@/shared/lib/format";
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
  StatusPill,
  Toolbar,
  dashboardButton,
  type Column,
} from "@/shared/ui/dashboard";
import {
  IconAlert,
  IconBox,
  IconEdit,
  IconPlus,
  IconRecycle,
  IconTrash,
} from "@/shared/ui/icons";
import { MaterialFormDialog } from "../components/MaterialFormDialog";
import { MOCK_PORTAL_RESTAURANT_ID } from "@/shared/mocks/restaurants";
import { useDishesStore } from "@/shared/stores";
import { nextId, useMaterials } from "../lib/dashboardStore";
import { getMaterialStatus, materialStatusConfig } from "../lib/materials";
import type { EcoMaterial, MaterialStatus } from "../types";

type StatusFilter = MaterialStatus | "all";

const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos los estados" },
  ...(
    Object.entries(materialStatusConfig) as [
      MaterialStatus,
      { label: string },
    ][]
  ).map(([value, { label }]) => ({
    value,
    label,
  })),
];

type FormState = EcoMaterial | null | undefined;

export function MaterialsPage() {
  const [materials, setMaterials] = useMaterials();
  const allDishes = useDishesStore((state) => state.dishes);
  const clearMaterial = useDishesStore((state) => state.clearMaterial);
  const dishes = useMemo(
    () =>
      allDishes.filter(
        (dish) => dish.restaurantId === MOCK_PORTAL_RESTAURANT_ID,
      ),
    [allDishes],
  );
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [formMaterial, setFormMaterial] = useState<FormState>(undefined);
  const [deleting, setDeleting] = useState<EcoMaterial | null>(null);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();
    return materials.filter(
      (material) =>
        `${material.name} ${material.type} ${material.supplier}`
          .toLowerCase()
          .includes(search) &&
        (status === "all" || getMaterialStatus(material) === status),
    );
  }, [materials, query, status]);

  const needRestock = materials.filter(
    (material) => getMaterialStatus(material) !== "available",
  ).length;
  const totalUnits = materials.reduce(
    (sum, material) => sum + material.stock,
    0,
  );
  const dishesUsing = (material: EcoMaterial) =>
    dishes.filter((dish) => dish.materialId === material.id).length;

  function saveMaterial(values: Omit<EcoMaterial, "id">) {
    if (formMaterial) {
      const id = formMaterial.id;
      setMaterials((previous) =>
        previous.map((material) =>
          material.id === id ? { ...values, id } : material,
        ),
      );
      toast.success("Material actualizado");
    } else {
      setMaterials((previous) => [
        { ...values, id: nextId(previous) },
        ...previous,
      ]);
      toast.success("Material agregado al inventario");
    }
    setFormMaterial(undefined);
  }

  function confirmDelete() {
    if (!deleting) return;
    const { id, name } = deleting;
    setMaterials((previous) =>
      previous.filter((material) => material.id !== id),
    );
    // Dishes that used it are left without packaging.
    clearMaterial(id);
    toast.success(`${name} eliminado del inventario`);
    setDeleting(null);
  }

  const columns: Column<EcoMaterial>[] = [
    {
      key: "name",
      header: "Material",
      hideOnMobile: true,
      cell: (material) => (
        <EntityCell
          icon={<IconRecycle size={18} />}
          title={material.name}
          subtitle={material.type}
        />
      ),
    },
    {
      key: "supplier",
      header: "Proveedor",
      cell: (material) => material.supplier,
    },
    {
      key: "stock",
      header: "Stock",
      cell: (material) => (
        <span>
          <span className="font-semibold">
            {formatNumber(material.stock)} un.
          </span>
          <span className="block text-footer font-normal text-ink-3">
            Mín. {formatNumber(material.minStock)}
          </span>
        </span>
      ),
    },
    {
      key: "usage",
      header: "Usado en",
      cell: (material) => {
        const count = dishesUsing(material);
        return count === 0 ? (
          <span className="text-ink-3">Ningún platillo</span>
        ) : (
          `${count} ${count === 1 ? "platillo" : "platillos"}`
        );
      },
    },
    {
      key: "status",
      header: "Estado",
      cell: (material) => {
        const { label, tone } =
          materialStatusConfig[getMaterialStatus(material)];
        return <StatusPill tone={tone}>{label}</StatusPill>;
      },
    },
  ];

  const deletingUsage = deleting ? dishesUsing(deleting) : 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Gestión del catálogo"
        title="Materiales eco"
        description="Stock y trazabilidad de tus empaques sustentables."
        action={
          <button
            type="button"
            className={dashboardButton.primary}
            onClick={() => setFormMaterial(null)}
          >
            <IconPlus size={18} />
            Agregar material
          </button>
        }
      />

      <StatGrid>
        <StatCard
          label="Materiales registrados"
          value={materials.length}
          icon={<IconRecycle />}
        />
        <StatCard
          label="Requieren reposición"
          value={needRestock}
          hint="Stock bajo o agotado"
          icon={<IconAlert />}
          emphasis={needRestock > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Unidades en stock"
          value={formatNumber(totalUnits)}
          icon={<IconBox />}
        />
        <StatCard
          label="Proveedores"
          value={new Set(materials.map((material) => material.supplier)).size}
          icon={<IconBox />}
        />
      </StatGrid>

      <Toolbar>
        <SearchField
          label="Buscar materiales"
          placeholder="Buscar material o proveedor"
          value={query}
          onChange={setQuery}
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
        getRowId={(material) => material.id}
        emptyMessage={
          materials.length === 0
            ? "Todavía no registraste materiales."
            : "No encontramos materiales con esos filtros."
        }
        footer={`${filtered.length} de ${materials.length} materiales`}
        mobileTitle={(material) => (
          <EntityCell
            icon={<IconRecycle size={18} />}
            title={material.name}
            subtitle={material.type}
          />
        )}
        actions={(material) => (
          <>
            <RowActionButton
              icon={<IconEdit size={18} />}
              label={`Editar ${material.name}`}
              title="Editar"
              onClick={() => setFormMaterial(material)}
            />
            <RowActionButton
              icon={<IconTrash size={18} />}
              label={`Eliminar ${material.name}`}
              title="Eliminar"
              tone="danger"
              onClick={() => setDeleting(material)}
            />
          </>
        )}
      />

      {formMaterial !== undefined && (
        <MaterialFormDialog
          key={formMaterial?.id ?? "new"}
          open
          material={formMaterial}
          onClose={() => setFormMaterial(undefined)}
          onSave={saveMaterial}
        />
      )}

      <ConfirmDialog
        open={deleting !== null}
        title={`¿Eliminar "${deleting?.name ?? ""}"?`}
        description={
          deletingUsage > 0
            ? `Lo usan ${deletingUsage} ${deletingUsage === 1 ? "platillo" : "platillos"}, que quedarán sin empaque asignado. Esta acción no se puede deshacer.`
            : "Esta acción no se puede deshacer."
        }
        confirmText="Sí, eliminar"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
