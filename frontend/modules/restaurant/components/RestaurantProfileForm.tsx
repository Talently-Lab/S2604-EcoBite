"use client";

import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { apiErrorMessage } from "@/shared/lib/api";
import { useZones } from "@/shared/services/zonesService";
import {
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import { isHttpUrl, loadsAsImage, notAnImageError } from "../lib/validation";
import { saveMyProfile } from "../services/restaurantService";
import { useMyRestaurantStore } from "../stores/myRestaurantStore";
import type { RestaurantProfile } from "../types";

type Field = "name" | "address" | "description" | "imageUrl";
type Errors = Partial<Record<Field, string>>;

const NAME_MIN = 2;
const NAME_MAX = 100;

type ProfileFormProps = {
  /** Profile as saved in the backend. */
  saved: RestaurantProfile;
  /** Called after saving, to load the profile again. */
  onSaved: () => void;
};

/**
 * Edits a draft of the profile. Mount it with the loaded profile (and a `key`
 * that changes when it reloads) so the draft starts from the saved data.
 */
export function RestaurantProfileForm({ saved, onSaved }: ProfileFormProps) {
  const formId = useId();
  const zones = useZones();
  const setRestaurantName = useMyRestaurantStore((state) => state.setName);
  const [draft, setDraft] = useState<RestaurantProfile>(saved);
  const [zoneId, setZoneId] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const isDirty =
    zoneId !== "" ||
    (Object.keys(draft) as Field[]).some((field) => draft[field] !== saved[field]);

  const update = (field: Field) => (event: { target: { value: string } }) =>
    setDraft((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const values = {
      name: draft.name.trim(),
      address: draft.address.trim(),
      description: draft.description.trim(),
      imageUrl: draft.imageUrl.trim(),
    };

    const nextErrors: Errors = {};
    if (values.name.length < NAME_MIN || values.name.length > NAME_MAX)
      nextErrors.name = `Ingresá un nombre de ${NAME_MIN} a ${NAME_MAX} caracteres`;
    if (!values.address) nextErrors.address = "Ingresá la dirección del local";
    if (values.imageUrl && !isHttpUrl(values.imageUrl))
      nextErrors.imageUrl = "Ingresá una URL que empiece con https://";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      if (
        values.imageUrl &&
        values.imageUrl !== saved.imageUrl &&
        !(await loadsAsImage(values.imageUrl))
      ) {
        setErrors({ imageUrl: notAnImageError });
        return;
      }
      await saveMyProfile(
        { ...values, zoneId: zoneId ? Number(zoneId) : null },
        saved,
      );
      setRestaurantName(values.name);
      toast.success("Perfil guardado");
      onSaved();
    } catch (error) {
      toast.error(apiErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setDraft(saved);
    setZoneId("");
    setErrors({});
  }

  const id = (field: Field | "zone") => `${formId}-${field}`;
  const errorProps = (field: Field) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` }
      : {};

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="grid gap-4 px-4 py-5 sm:grid-cols-2 sm:px-5">
        <FormField
          label="Nombre del restaurante"
          htmlFor={id("name")}
          error={errors.name}
        >
          <input
            id={id("name")}
            value={draft.name}
            maxLength={NAME_MAX}
            onChange={update("name")}
            className={fieldControlClasses}
            {...errorProps("name")}
          />
        </FormField>
        <FormField
          label="Zona de cobertura"
          htmlFor={id("zone")}
          hint={
            zones.error ??
            "Todavía no podemos mostrar la zona guardada. Elegí una solo si querés cambiarla."
          }
        >
          <select
            id={id("zone")}
            value={zoneId}
            onChange={(event) => setZoneId(event.target.value)}
            className={fieldControlClasses}
          >
            <option value="">Sin cambios</option>
            {(zones.data ?? []).map((zone) => (
              <option key={zone.id} value={zone.id}>
                {zone.name}
              </option>
            ))}
          </select>
        </FormField>
        <div className="sm:col-span-2">
          <FormField
            label="Dirección"
            htmlFor={id("address")}
            error={errors.address}
            hint="Calle, número y ciudad. La usamos para calcular las distancias de entrega."
          >
            <input
              id={id("address")}
              value={draft.address}
              autoComplete="street-address"
              onChange={update("address")}
              className={fieldControlClasses}
              {...errorProps("address")}
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            label="Descripción"
            htmlFor={id("description")}
            hint="Opcional. La ven los clientes en el detalle del restaurante."
          >
            <textarea
              id={id("description")}
              rows={3}
              value={draft.description}
              onChange={update("description")}
              className={`${fieldControlClasses} h-auto resize-none py-2`}
            />
          </FormField>
        </div>
        <div className="sm:col-span-2">
          <FormField
            label="Imagen (URL)"
            htmlFor={id("imageUrl")}
            error={errors.imageUrl}
            hint="Opcional. Pegá la dirección de la imagen (termina en .jpg, .png…), no la de la página donde está. Se muestra en la tarjeta y en el detalle del restaurante."
          >
            <input
              id={id("imageUrl")}
              type="url"
              inputMode="url"
              placeholder="https://…"
              value={draft.imageUrl}
              onChange={update("imageUrl")}
              className={fieldControlClasses}
              {...errorProps("imageUrl")}
            />
          </FormField>
        </div>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-line-soft bg-sage px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
        <button
          type="button"
          className={dashboardButton.outline}
          onClick={reset}
          disabled={!isDirty || saving}
        >
          Descartar
        </button>
        <button
          type="submit"
          className={dashboardButton.primary}
          disabled={!isDirty || saving}
        >
          {saving ? "Guardando…" : "Guardar perfil"}
        </button>
      </div>
    </form>
  );
}
