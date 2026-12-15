"use client";

import { useState, type ChangeEvent } from "react";
import { IconEye, IconEyeOff } from "@/shared/ui/icons";

type AuthFieldProps = {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  minLength?: number;
  maxLength?: number;
  describedBy?: string;
  invalid?: boolean;
  defaultValue?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

/** Text input of the auth forms. Password fields get a show/hide toggle. */
export function AuthField({
  label,
  name,
  type = "text",
  autoComplete,
  minLength,
  maxLength,
  describedBy,
  invalid,
  defaultValue,
  onChange,
}: AuthFieldProps) {
  const isPassword = type === "password";
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="flex flex-col gap-1 text-sm font-medium text-stone-700">
      <label htmlFor={name}>{label}</label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && isVisible ? "text" : type}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={maxLength}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          defaultValue={defaultValue}
          onChange={onChange}
          required
          className={`w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-base text-stone-900 outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-200 aria-invalid:border-red-500 ${isPassword ? "pr-11" : ""}`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsVisible((visible) => !visible)}
            aria-label={isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={isVisible}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-stone-500 hover:text-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-200"
          >
            {isVisible ? <IconEyeOff size={20} /> : <IconEye size={20} />}
          </button>
        )}
      </div>
    </div>
  );
}
