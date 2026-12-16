"use client";

type AvailabilityToggleProps = {
  checked: boolean;
  label: string;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
};

/** Active / inactive switch of a dish. */
export function AvailabilityToggle({
  checked,
  label,
  disabled = false,
  onChange,
}: AvailabilityToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2 rounded-pill focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-wait disabled:opacity-60"
    >
      <span
        className={`relative h-6 w-10 shrink-0 rounded-pill transition-colors ${checked ? "bg-eco-700" : "bg-line-soft"}`}
      >
        <span
          className={`absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-4" : ""
          }`}
        />
      </span>
      <span
        className={`text-body-small ${checked ? "text-eco-fg" : "text-ink-3"}`}
      >
        {checked ? "Activo" : "Inactivo"}
      </span>
    </button>
  );
}
