"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Dialog,
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import type { Dish, DishCategory, EcoMaterial } from "../types";

export const dishCategories: DishCategory[] = [
  "Principal",
  "Entrada",
  "Postre",
  "Bebida",
];

type DishFormDialogProps = {
  open: boolean;
  dish: Dish | null;
  materials: EcoMaterial[];
  onClose: () => void;
  onSave: (values: Omit<Dish, "id">) => void;
};

type Errors = Partial<Record<"name" | "price" | "ecoPoints", string>>;

export function DishFormDialog({
  open,
  dish,
  materials,
  onClose,
  onSave,
}: DishFormDialogProps) {
  const formId = useId();
  const [name, setName] = useState(dish?.name ?? "");
  const [category, setCategory] = useState<DishCategory>(
    dish?.category ?? "Principal",
  );
  const [price, setPrice] = useState(dish ? String(dish.price) : "");
  const [ecoPoints, setEcoPoints] = useState(
    dish ? String(dish.ecoPoints) : "",
  );
  const [materialId, setMaterialId] = useState(
    dish?.materialId != null ? String(dish.materialId) : "",
  );
  const [available, setAvailable] = useState(dish?.available ?? true);
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = "Ingresá el nombre del platillo";
    if (!price || Number(price) <= 0)
      nextErrors.price = "Ingresá un precio mayor a 0";
    if (ecoPoints === "" || Number(ecoPoints) < 0)
      nextErrors.ecoPoints = "Ingresá 0 o más eco-puntos";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      name: name.trim(),
      category,
      price: Number(price),
      ecoPoints: Number(ecoPoints),
      materialId: materialId ? Number(materialId) : null,
      available,
    });
  }

  const ids = {
    name: `${formId}-name`,
    category: `${formId}-category`,
    price: `${formId}-price`,
    ecoPoints: `${formId}-points`,
    material: `${formId}-material`,
  };
  const errorProps = (field: keyof Errors) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${ids[field]}-error` }
      : {};

  return (
    <Dialog
      open={open}
      onClose={onClose}
      eyebrow="Gestión del menú"
      title={dish ? "Editar platillo" : "Nuevo platillo"}
      description={
        dish
          ? "Actualizá los datos del platillo."
          : "Agregá un platillo a tu menú en EcoBite."
      }
      footer={
        <>
          <button
            type="button"
            className={dashboardButton.outline}
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form={formId}
            className={dashboardButton.primary}
          >
            {dish ? "Guardar cambios" : "Agregar platillo"}
          </button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit}
        className="grid gap-4 sm:grid-cols-2"
      >
        <div className="sm:col-span-2">
          <FormField
            label="Nombre del platillo"
            htmlFor={ids.name}
            error={errors.name}
          >
            <input
              id={ids.name}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("name")}
            />
          </FormField>
        </div>
        <FormField label="Categoría" htmlFor={ids.category}>
          <select
            id={ids.category}
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as DishCategory)
            }
            className={fieldControlClasses}
          >
            {dishCategories.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>
        <FormField
          label="Precio (ARS)"
          htmlFor={ids.price}
          error={errors.price}
        >
          <input
            id={ids.price}
            type="number"
            inputMode="numeric"
            min={0}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("price")}
          />
        </FormField>
        <FormField
          label="Eco-puntos por compra"
          htmlFor={ids.ecoPoints}
          error={errors.ecoPoints}
          hint="Lo que suma el cliente al pedirlo."
        >
          <input
            id={ids.ecoPoints}
            type="number"
            inputMode="numeric"
            min={0}
            value={ecoPoints}
            onChange={(event) => setEcoPoints(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("ecoPoints")}
          />
        </FormField>
        <FormField
          label="Empaque eco"
          htmlFor={ids.material}
          hint="Material con el que se entrega."
        >
          <select
            id={ids.material}
            value={materialId}
            onChange={(event) => setMaterialId(event.target.value)}
            className={fieldControlClasses}
          >
            <option value="">Sin empaque</option>
            {materials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.name}
              </option>
            ))}
          </select>
        </FormField>
        <label className="flex items-center justify-between gap-4 rounded-md border border-line-soft px-4 py-3 sm:col-span-2">
          <span>
            <span className="block text-label text-ink">
              Disponible para pedir
            </span>
            <span className="block text-footer font-normal text-ink-3">
              Si lo desactivás, se muestra como agotado.
            </span>
          </span>
          <input
            type="checkbox"
            checked={available}
            onChange={(event) => setAvailable(event.target.checked)}
            className="size-5 shrink-0 accent-eco-700"
          />
        </label>
      </form>
    </Dialog>
  );
}
