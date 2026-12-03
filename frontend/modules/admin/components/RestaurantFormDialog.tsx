"use client";

import { useId, useState, type FormEvent } from "react";
import {
  Dialog,
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import type {
  CatalogRestaurant,
  RestaurantFormValues,
} from "@/shared/types/restaurant";

type RestaurantFormDialogProps = {
  open: boolean;
  restaurant: CatalogRestaurant | null;
  zones: string[];
  onClose: () => void;
  onSave: (values: RestaurantFormValues) => void;
};

type Field =
  | "name"
  | "category"
  | "contactEmail"
  | "zone"
  | "imageUrl"
  | "hours";
type Errors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidImageUrl(value: string) {
  if (value.startsWith("/")) return true;
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function RestaurantFormDialog({
  open,
  restaurant,
  zones,
  onClose,
  onSave,
}: RestaurantFormDialogProps) {
  const formId = useId();
  const [name, setName] = useState(restaurant?.name ?? "");
  const [category, setCategory] = useState(restaurant?.category ?? "");
  const [contactEmail, setContactEmail] = useState(
    restaurant?.contactEmail ?? "",
  );
  const [zone, setZone] = useState(restaurant?.zone ?? zones[0] ?? "");
  const [certified, setCertified] = useState(restaurant?.certified ?? false);
  const [imageUrl, setImageUrl] = useState(restaurant?.imageUrl ?? "");
  const [openingTime, setOpeningTime] = useState(
    restaurant?.openingTime ?? "09:00",
  );
  const [closingTime, setClosingTime] = useState(
    restaurant?.closingTime ?? "23:00",
  );
  const [errors, setErrors] = useState<Errors>({});

  // An edited restaurant may sit in a zone that was removed from coverage.
  const zoneOptions = zone && !zones.includes(zone) ? [zone, ...zones] : zones;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!name.trim()) nextErrors.name = "Ingresá el nombre del restaurante";
    if (!category.trim()) nextErrors.category = "Ingresá la categoría";
    if (!EMAIL_PATTERN.test(contactEmail.trim()))
      nextErrors.contactEmail = "Ingresá un email válido";
    if (!zone) nextErrors.zone = "Primero agregá una zona de cobertura";
    if (imageUrl.trim() && !isValidImageUrl(imageUrl.trim()))
      nextErrors.imageUrl =
        "Ingresá una URL que empiece con https:// o una ruta del sitio";
    if (!TIME_PATTERN.test(openingTime) || !TIME_PATTERN.test(closingTime))
      nextErrors.hours = "Ingresá el horario de apertura y de cierre";
    else if (openingTime === closingTime)
      nextErrors.hours =
        "La apertura y el cierre no pueden ser a la misma hora";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onSave({
      name: name.trim(),
      category: category.trim(),
      contactEmail: contactEmail.trim(),
      zone,
      certified,
      imageUrl: imageUrl.trim(),
      openingTime,
      closingTime,
    });
  }

  const id = (field: Field | "certified" | "closingTime") =>
    `${formId}-${field}`;
  const errorProps = (field: Field) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` }
      : {};

  return (
    <Dialog
      open={open}
      onClose={onClose}
      eyebrow="Gestión de locales"
      title={restaurant ? "Editar restaurante" : "Agregar restaurante"}
      description={
        restaurant
          ? "Actualizá los datos del local."
          : "El local queda dado de alta y visible para los clientes."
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
            {restaurant ? "Guardar cambios" : "Agregar restaurante"}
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
            label="Nombre del restaurante"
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
        <FormField
          label="Categoría"
          htmlFor={id("category")}
          error={errors.category}
        >
          <input
            id={id("category")}
            value={category}
            placeholder="Ej.: Plant-based"
            onChange={(event) => setCategory(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("category")}
          />
        </FormField>
        <FormField label="Zona" htmlFor={id("zone")} error={errors.zone}>
          <select
            id={id("zone")}
            value={zone}
            onChange={(event) => setZone(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("zone")}
          >
            {zoneOptions.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            label="Email de contacto"
            htmlFor={id("contactEmail")}
            error={errors.contactEmail}
          >
            <input
              id={id("contactEmail")}
              type="email"
              inputMode="email"
              autoComplete="off"
              value={contactEmail}
              onChange={(event) => setContactEmail(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("contactEmail")}
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            label="Imagen (URL)"
            htmlFor={id("imageUrl")}
            error={errors.imageUrl}
            hint="Opcional. Se muestra en la tarjeta y en el detalle del local."
          >
            <input
              id={id("imageUrl")}
              type="url"
              inputMode="url"
              placeholder="https://images.unsplash.com/..."
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              className={fieldControlClasses}
              {...errorProps("imageUrl")}
            />
          </FormField>
        </div>
        <FormField
          label="Abre a las"
          htmlFor={id("hours")}
          error={errors.hours}
        >
          <input
            id={id("hours")}
            type="time"
            value={openingTime}
            onChange={(event) => setOpeningTime(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("hours")}
          />
        </FormField>
        <FormField
          label="Cierra a las"
          htmlFor={id("closingTime")}
          hint="Si cierra después de medianoche, poné la hora del día siguiente."
        >
          <input
            id={id("closingTime")}
            type="time"
            value={closingTime}
            onChange={(event) => setClosingTime(event.target.value)}
            className={fieldControlClasses}
            aria-invalid={errors.hours ? true : undefined}
          />
        </FormField>
        <label
          htmlFor={id("certified")}
          className="flex cursor-pointer items-start gap-3 rounded-md border border-line-soft p-3 sm:col-span-2"
        >
          <input
            id={id("certified")}
            type="checkbox"
            checked={certified}
            onChange={(event) => setCertified(event.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-eco-700"
          />
          <span>
            <span className="block text-label text-ink">
              Tiene el sello EcoBite
            </span>
            <span className="block text-footer font-normal text-ink-3">
              Si no, queda como “En revisión” hasta verificar sus envases y
              entregas.
            </span>
          </span>
        </label>
      </form>
    </Dialog>
  );
}
