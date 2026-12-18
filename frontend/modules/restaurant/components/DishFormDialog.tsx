"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Dialog,
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import { isHttpUrl, loadsAsImage, notAnImageError } from "../lib/validation";
import type { DishOptions, DishValues, PortalDish } from "../types";

type DishFormDialogProps = {
  open: boolean;
  dish: PortalDish | null;
  options: DishOptions;
  saving: boolean;
  onClose: () => void;
  onSave: (values: DishValues) => void;
};

type Field = "name" | "price" | "category" | "packaging" | "imageUrl";
type Errors = Partial<Record<Field, string>>;

const NAME_MAX = 150;

export function DishFormDialog({
  open,
  dish,
  options,
  saving,
  onClose,
  onSave,
}: DishFormDialogProps) {
  const formId = useId();
  const [name, setName] = useState(dish?.name ?? "");
  const [description, setDescription] = useState(dish?.description ?? "");
  const [price, setPrice] = useState(dish ? String(dish.price) : "");
  const [categoryId, setCategoryId] = useState(
    dish ? String(dish.categoryId) : "",
  );
  const [packagingTypeId, setPackagingTypeId] = useState(
    dish ? String(dish.packagingTypeId) : "",
  );
  const [imageUrl, setImageUrl] = useState(dish?.imageUrl ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [checkingImage, setCheckingImage] = useState(false);
  const busy = saving || checkingImage;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = "Ingresá el nombre del platillo";
    else if (name.trim().length > NAME_MAX)
      nextErrors.name = `Usá ${NAME_MAX} caracteres o menos`;

    if (!price || !(Number(price) > 0))
      nextErrors.price = "Ingresá un precio mayor a 0";

    if (!categoryId) nextErrors.category = "Elegí una categoría";
    if (!packagingTypeId) nextErrors.packaging = "Elegí el tipo de envase";
    if (imageUrl.trim() && !isHttpUrl(imageUrl.trim()))
      nextErrors.imageUrl = "Ingresá una URL que empiece con https://";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const url = imageUrl.trim();
    if (url && url !== dish?.imageUrl) {
      setCheckingImage(true);
      const isImage = await loadsAsImage(url);
      setCheckingImage(false);
      if (!isImage) {
        setErrors({ imageUrl: notAnImageError });
        return;
      }
    }

    onSave({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      imageUrl: imageUrl.trim(),
      categoryId: Number(categoryId),
      packagingTypeId: Number(packagingTypeId),
    });
  }

  const ids = {
    name: `${formId}-name`,
    description: `${formId}-description`,
    category: `${formId}-category`,
    price: `${formId}-price`,
    packaging: `${formId}-packaging`,
    imageUrl: `${formId}-image`,
  };
  const errorProps = (field: Field) =>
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
          : "Agregá un platillo a tu menú en EcoBite. Queda activo para tus clientes."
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
            disabled={busy}
          >
            {busy
              ? "Guardando…"
              : dish
                ? "Guardar cambios"
                : "Agregar platillo"}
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
              maxLength={NAME_MAX}
              onChange={(event) => setName(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("name")}
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            label="Descripción"
            htmlFor={ids.description}
            hint="Opcional. La ven los clientes en el menú."
          >
            <textarea
              id={ids.description}
              rows={2}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className={`${fieldControlClasses} h-auto resize-none py-2`}
            />
          </FormField>
        </div>
        <FormField
          label="Categoría"
          htmlFor={ids.category}
          error={errors.category}
        >
          <select
            id={ids.category}
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("category")}
          >
            <option value="" disabled>
              Elegí una categoría
            </option>
            {options.categories.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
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
            inputMode="decimal"
            min={0}
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("price")}
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            label="Tipo de envase"
            htmlFor={ids.packaging}
            error={errors.packaging}
            hint="Con qué envase sustentable se entrega."
          >
            <select
              id={ids.packaging}
              value={packagingTypeId}
              onChange={(event) => setPackagingTypeId(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("packaging")}
            >
              <option value="" disabled>
                Elegí el tipo de envase
              </option>
              {options.packagingTypes.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                </option>
              ))}
            </select>
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            label="Foto (URL)"
            htmlFor={ids.imageUrl}
            error={errors.imageUrl}
            hint="Opcional. Pegá la dirección de la imagen (termina en .jpg, .png…), no la de la página donde está. Se muestra en el menú."
          >
            <input
              id={ids.imageUrl}
              type="url"
              inputMode="url"
              placeholder="https://…"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("imageUrl")}
            />
          </FormField>
        </div>
      </form>
    </Dialog>
  );
}
