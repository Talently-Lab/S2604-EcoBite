"use client";

type AvailabilityToggleProps = {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
};

export function AvailabilityToggle({
  checked,
  label,
  onChange,
}: AvailabilityToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2 rounded-pill focus-visible:shadow-focus focus-visible:outline-none"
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
        {checked ? "Disponible" : "Agotado"}
      </span>
    </button>
  );
}
