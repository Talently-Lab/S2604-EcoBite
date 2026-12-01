"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Dialog,
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import { materialTypes } from "../lib/materials";
import type { EcoMaterial, MaterialType } from "../types";

type MaterialFormDialogProps = {
  open: boolean;
  material: EcoMaterial | null;
  onClose: () => void;
  onSave: (values: Omit<EcoMaterial, "id">) => void;
};

type Field = "name" | "supplier" | "stock" | "minStock";
type Errors = Partial<Record<Field, string>>;

export function MaterialFormDialog({
  open,
  material,
  onClose,
  onSave,
}: MaterialFormDialogProps) {
  const formId = useId();
  const [name, setName] = useState(material?.name ?? "");
  const [type, setType] = useState<MaterialType>(
    material?.type ?? materialTypes[0],
  );
  const [supplier, setSupplier] = useState(material?.supplier ?? "");
  const [stock, setStock] = useState(material ? String(material.stock) : "");
  const [minStock, setMinStock] = useState(
    material ? String(material.minStock) : "",
  );
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = "Ingresá el nombre del material";
    if (!supplier.trim()) nextErrors.supplier = "Ingresá el proveedor";
    if (stock === "" || Number(stock) < 0)
      nextErrors.stock = "Ingresá 0 o más unidades";
    if (minStock === "" || Number(minStock) < 0)
      nextErrors.minStock = "Ingresá 0 o más unidades";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      name: name.trim(),
      type,
      supplier: supplier.trim(),
      stock: Number(stock),
      minStock: Number(minStock),
    });
  }

  const id = (field: Field | "type") => `${formId}-${field}`;
  const errorProps = (field: Field) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` }
      : {};

  return (
    <Dialog
      open={open}
      onClose={onClose}
      eyebrow="Gestión de inventario"
      title={material ? "Editar material" : "Nuevo material"}
      description={
        material
          ? "Actualizá el stock o los datos del material."
          : "Registrá un empaque o insumo sustentable."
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
            {material ? "Guardar cambios" : "Agregar material"}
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
            label="Nombre del material"
            htmlFor={id("name")}
            error={errors.name}
          >
            <input
              id={id("name")}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("name")}
            />
          </FormField>
        </div>
        <FormField label="Tipo" htmlFor={id("type")}>
          <select
            id={id("type")}
            value={type}
            onChange={(event) => setType(event.target.value as MaterialType)}
            className={fieldControlClasses}
          >
            {materialTypes.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>
        <FormField
          label="Proveedor"
          htmlFor={id("supplier")}
          error={errors.supplier}
        >
          <input
            id={id("supplier")}
            value={supplier}
            onChange={(event) => setSupplier(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("supplier")}
          />
        </FormField>
        <FormField
          label="Unidades en stock"
          htmlFor={id("stock")}
          error={errors.stock}
        >
          <input
            id={id("stock")}
            type="number"
            inputMode="numeric"
            min={0}
            value={stock}
            onChange={(event) => setStock(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("stock")}
          />
        </FormField>
        <FormField
          label="Stock mínimo"
          htmlFor={id("minStock")}
          error={errors.minStock}
          hint="Debajo de este número te avisamos que repongas."
        >
          <input
            id={id("minStock")}
            type="number"
            inputMode="numeric"
            min={0}
            value={minStock}
            onChange={(event) => setMinStock(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("minStock")}
          />
        </FormField>
      </form>
    </Dialog>
  );
}
