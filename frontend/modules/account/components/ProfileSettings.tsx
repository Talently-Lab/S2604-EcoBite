"use client";

import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { formatList } from "@/shared/lib/format";
import { saveProfile } from "@/shared/services/sessionService";
import { useZones } from "@/shared/services/zonesService";
import type { SessionUser } from "@/shared/types/session";
import {
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";

type Field = "name" | "email" | "phone" | "address" | "zone";
type Errors = Partial<Record<Field, string>>;

const PHONE_PATTERN = /^\+?[\d\s()-]{8,20}$/;

type Draft = Record<Field, string>;

const draftFrom = (user: SessionUser): Draft => ({
  name: user.name,
  email: user.email,
  phone: user.phone ?? "",
  address: user.address ?? "",
  zone: user.zone ?? "",
});

export function ProfileSettings({ user }: { user: SessionUser }) {
  const formId = useId();
  const [draft, setDraft] = useState<Draft>(() => draftFrom(user));
  const [errors, setErrors] = useState<Errors>({});
  const [isSaving, setIsSaving] = useState(false);
  const zones = useZones();

  const saved = draftFrom(user);
  const isDirty = (Object.keys(draft) as Field[]).some(
    (field) => draft[field] !== saved[field],
  );

  const zoneNames = (zones.data ?? []).map((zone) => zone.name);
  // A saved zone outside the delivery list stays selectable.
  const zoneOptions =
    draft.zone && !zoneNames.includes(draft.zone)
      ? [draft.zone, ...zoneNames]
      : zoneNames;

  const update = (field: Field) => (event: { target: { value: string } }) =>
    setDraft((current) => ({ ...current, [field]: event.target.value }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = draft.name.trim();
    const phone = draft.phone.trim();
    const address = draft.address.trim();

    const nextErrors: Errors = {};
    if (!name) nextErrors.name = "Ingresá tu nombre";
    if (phone && !PHONE_PATTERN.test(phone))
      nextErrors.phone = "Ingresá un teléfono válido";
    if (address && !draft.zone)
      nextErrors.zone = "Elegí el barrio de tu dirección";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    const result = await saveProfile({
      name,
      email: user.email,
      phone: phone || undefined,
      address: address || undefined,
      zone: address ? draft.zone : undefined,
    });
    setIsSaving(false);

    if (result.success) {
      setDraft({
        name,
        email: user.email,
        phone,
        address,
        zone: address ? draft.zone : "",
      });
      toast.success("Tus datos se guardaron");
    } else {
      toast.error(result.error);
    }
  }

  const id = (field: Field) => `${formId}-${field}`;
  const errorProps = (field: Field) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` }
      : {};

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-8">
      <section
        aria-labelledby={`${formId}-personal`}
        className="rounded-lg border border-line-soft bg-surface p-5 sm:p-6"
      >
        <h2 id={`${formId}-personal`} className="text-title-3 text-forest">
          Datos personales
        </h2>
        <p className="mt-1 text-body-small text-ink-2">
          Los usamos para tus pedidos y para avisarte cómo vienen.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <FormField
              label="Nombre y apellido"
              htmlFor={id("name")}
              error={errors.name}
            >
              <input
                id={id("name")}
                autoComplete="name"
                value={draft.name}
                onChange={update("name")}
                className={fieldControlClasses}
                {...errorProps("name")}
              />
            </FormField>
          </div>
          {/* TODO(back): no endpoint to change the email yet. */}
          <FormField
            label="Email"
            htmlFor={id("email")}
            hint="Es el de tu cuenta, no se puede cambiar."
          >
            <input
              id={id("email")}
              type="email"
              value={draft.email}
              readOnly
              className={`${fieldControlClasses} cursor-not-allowed bg-surface-alt text-ink-3`}
            />
          </FormField>
          <FormField
            label="Teléfono (opcional)"
            htmlFor={id("phone")}
            error={errors.phone}
          >
            <input
              id={id("phone")}
              type="tel"
              autoComplete="tel"
              placeholder="11 5555-1234"
              value={draft.phone}
              onChange={update("phone")}
              className={fieldControlClasses}
              {...errorProps("phone")}
            />
          </FormField>
        </div>
      </section>

      <section
        aria-labelledby={`${formId}-delivery`}
        className="rounded-lg border border-line-soft bg-surface p-5 sm:p-6"
      >
        <h2 id={`${formId}-delivery`} className="text-title-3 text-forest">
          Dirección de entrega
        </h2>
        <p className="mt-1 text-body-small text-ink-2">
          Tu dirección guardada completa el checkout automáticamente.
          {zoneNames.length > 0 && ` Repartimos en ${formatList(zoneNames)}.`}
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-[2fr_1fr]">
          <FormField
            label="Dirección (opcional)"
            htmlFor={id("address")}
            hint="Calle, altura y departamento."
          >
            <input
              id={id("address")}
              autoComplete="street-address"
              placeholder="Ej.: Gorriti 4850, 2º A"
              value={draft.address}
              onChange={update("address")}
              className={fieldControlClasses}
            />
          </FormField>
          <FormField
            label="Barrio"
            htmlFor={id("zone")}
            error={
              errors.zone ??
              (zones.error ? "No pudimos cargar los barrios" : undefined)
            }
          >
            <select
              id={id("zone")}
              value={draft.zone}
              onChange={update("zone")}
              className={fieldControlClasses}
              {...errorProps("zone")}
            >
              <option value="">Elegí tu barrio</option>
              {zoneOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </FormField>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {isDirty && (
          <button
            type="button"
            className={dashboardButton.ghost}
            onClick={() => {
              setDraft(saved);
              setErrors({});
            }}
          >
            Descartar cambios
          </button>
        )}
        <button
          type="submit"
          className={dashboardButton.primary}
          disabled={isSaving || !isDirty}
        >
          {isSaving ? "Guardando…" : "Guardar cambios"}
        </button>
      </div>
    </form>
  );
}
