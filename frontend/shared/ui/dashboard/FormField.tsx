import type { ReactNode } from "react";

export const fieldControlClasses =
  "h-11 w-full rounded-md border border-line bg-surface px-3 text-body text-ink focus:border-eco-700 focus:shadow-focus-input focus:outline-none aria-invalid:border-danger";

type FormFieldProps = {
  label: string;
  htmlFor: string;
  error?: string;
  hint?: string;
  children: ReactNode;
};

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-label text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-footer text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-footer font-normal text-ink-3">{hint}</p>
      )}
    </div>
  );
}
