import type { Zone } from "@/shared/types/zone";
import { FormField, fieldControlClasses } from "@/shared/ui/dashboard";
import type {
  DeliveryAddress,
  DeliveryErrors,
  DeliveryField,
} from "../lib/checkoutValidation";

type DeliveryAddressFieldsProps = {
  idPrefix: string;
  value: DeliveryAddress;
  /** Zones of the backend; empty while they load or if they failed. */
  zones: Zone[];
  errors: DeliveryErrors;
  onChange: <K extends keyof DeliveryAddress>(
    field: K,
    value: DeliveryAddress[K],
  ) => void;
};

export function DeliveryAddressFields({
  idPrefix,
  value,
  zones,
  errors,
  onChange,
}: DeliveryAddressFieldsProps) {
  const id = (field: string) => `${idPrefix}-${field}`;
  const errorProps = (field: DeliveryField) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` }
      : {};

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormField
          label="Dirección"
          htmlFor={id("street")}
          error={errors.street}
        >
          <input
            id={id("street")}
            autoComplete="street-address"
            placeholder="Calle y altura"
            value={value.street}
            onChange={(event) => onChange("street", event.target.value)}
            className={fieldControlClasses}
            {...errorProps("street")}
          />
        </FormField>
      </div>
      <FormField label="Barrio" htmlFor={id("zone")} error={errors.zone}>
        <select
          id={id("zone")}
          value={value.zone}
          onChange={(event) => onChange("zone", event.target.value)}
          disabled={zones.length === 0}
          className={fieldControlClasses}
          {...errorProps("zone")}
        >
          <option value="">Elegí tu barrio</option>
          {zones.map((zone) => (
            <option key={zone.id}>{zone.name}</option>
          ))}
        </select>
      </FormField>
      <FormField
        label="Piso / departamento (opcional)"
        htmlFor={id("apartment")}
      >
        <input
          id={id("apartment")}
          placeholder="Ej.: 4º B"
          value={value.apartment}
          onChange={(event) => onChange("apartment", event.target.value)}
          className={fieldControlClasses}
        />
      </FormField>
      <FormField
        label="Teléfono (opcional)"
        htmlFor={id("phone")}
        error={errors.phone}
        hint="Para que el local te avise si hay algún cambio."
      >
        <input
          id={id("phone")}
          type="tel"
          autoComplete="tel"
          placeholder="11 5555-1234"
          value={value.phone}
          onChange={(event) => onChange("phone", event.target.value)}
          className={fieldControlClasses}
          {...errorProps("phone")}
        />
      </FormField>
      <div className="sm:col-span-2">
        <FormField
          label="Indicaciones para la entrega (opcional)"
          htmlFor={id("notes")}
        >
          <textarea
            id={id("notes")}
            rows={2}
            placeholder="Timbre, entre calles, referencias…"
            value={value.notes}
            onChange={(event) => onChange("notes", event.target.value)}
            className={`${fieldControlClasses} h-auto resize-none py-2`}
          />
        </FormField>
      </div>
    </div>
  );
}
