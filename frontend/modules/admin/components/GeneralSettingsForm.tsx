"use client";

import { useId, useState, type FormEvent } from "react";
import {
  FormField,
  dashboardButton,
  fieldControlClasses,
  useToast,
} from "@/shared/ui/dashboard";
import { useSettingsStore } from "../stores/settingsStore";
import type { Currency } from "../types";

type Field = "platformName" | "supportEmail";
type Errors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const currencyOptions: { value: Currency; label: string }[] = [
  { value: "ARS", label: "ARS — Peso argentino" },
];

/**
 * Edits a draft copy of the general settings; the store only changes on save.
 * Mount it once the settings store has hydrated so the draft starts from the saved data.
 */
export function GeneralSettingsForm() {
  const general = useSettingsStore((state) => state.general);
  const updateGeneral = useSettingsStore((state) => state.updateGeneral);
  const showToast = useToast();
  const formId = useId();

  const [platformName, setPlatformName] = useState(general.platformName);
  const [supportEmail, setSupportEmail] = useState(general.supportEmail);
  const [currency, setCurrency] = useState<Currency>(general.currency);
  const [errors, setErrors] = useState<Errors>({});

  const isDirty =
    platformName !== general.platformName ||
    supportEmail !== general.supportEmail ||
    currency !== general.currency;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: Errors = {};
    if (!platformName.trim())
      nextErrors.platformName = "Ingresá el nombre de la plataforma";
    if (!EMAIL_PATTERN.test(supportEmail.trim()))
      nextErrors.supportEmail = "Ingresá un email válido";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const values = {
      platformName: platformName.trim(),
      supportEmail: supportEmail.trim(),
      currency,
    };
    updateGeneral(values);
    setPlatformName(values.platformName);
    setSupportEmail(values.supportEmail);
    showToast("Información general guardada");
  }

  function reset() {
    setPlatformName(general.platformName);
    setSupportEmail(general.supportEmail);
    setCurrency(general.currency);
    setErrors({});
  }

  const id = (field: Field | "currency") => `${formId}-${field}`;
  const errorProps = (field: Field) =>
    errors[field]
      ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` }
      : {};

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className="grid gap-4 px-4 py-5 sm:grid-cols-2 sm:px-5">
        <FormField
          label="Nombre de la plataforma"
          htmlFor={id("platformName")}
          error={errors.platformName}
        >
          <input
            id={id("platformName")}
            value={platformName}
            onChange={(event) => setPlatformName(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("platformName")}
          />
        </FormField>
        <FormField
          label="Email de soporte"
          htmlFor={id("supportEmail")}
          error={errors.supportEmail}
          hint="Lo ven clientes y restaurantes cuando necesitan ayuda."
        >
          <input
            id={id("supportEmail")}
            type="email"
            inputMode="email"
            value={supportEmail}
            onChange={(event) => setSupportEmail(event.target.value)}
            className={fieldControlClasses}
            {...errorProps("supportEmail")}
          />
        </FormField>
        <FormField
          label="Moneda"
          htmlFor={id("currency")}
          hint="Por ahora el piloto opera solo en pesos."
        >
          <select
            id={id("currency")}
            value={currency}
            onChange={(event) => setCurrency(event.target.value as Currency)}
            className={fieldControlClasses}
          >
            {currencyOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>
      </div>
      <div className="flex flex-col-reverse gap-2 border-t border-line-soft bg-sage px-4 py-3 sm:flex-row sm:justify-end sm:px-5">
        <button
          type="button"
          className={dashboardButton.outline}
          onClick={reset}
          disabled={!isDirty}
        >
          Descartar
        </button>
        <button
          type="submit"
          className={dashboardButton.primary}
          disabled={!isDirty}
        >
          Guardar cambios
        </button>
      </div>
    </form>
  );
}
