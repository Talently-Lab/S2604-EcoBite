"use client";

import {
  cuisineOptions,
  packagingOptions,
  sealOptions,
  toggleFilter,
} from "../lib/filters";

type FilterPanelProps = {
  id: string;
  filters: string[];
  onFiltersChange: (filters: string[]) => void;
  /** Hidden below `lg` unless the mobile toggle opened it. */
  isOpenOnMobile: boolean;
};

type Option = { value: string; label: string };

const chip =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-pill border border-line-soft bg-surface px-3.5 py-1.5 text-body-small font-semibold text-ink-2 transition-colors select-none hover:border-forest-2 hover:text-forest has-checked:border-forest-2 has-checked:bg-mint-pale has-checked:text-forest has-focus-visible:shadow-focus";

function ChipGroup({
  legend,
  options,
  type,
  name,
  isChecked,
  onChange,
}: {
  legend: string;
  options: Option[];
  type: "checkbox" | "radio";
  name: string;
  isChecked: (value: string) => boolean;
  onChange: (value: string, checked: boolean) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-label text-ink">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className={chip}>
            <input
              type={type}
              name={name}
              value={option.value}
              checked={isChecked(option.value)}
              onChange={(event) => onChange(option.value, event.target.checked)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FilterPanel({
  id,
  filters,
  onFiltersChange,
  isOpenOnMobile,
}: FilterPanelProps) {
  // TODO: send the filters to the backend once the endpoint supports them.
  const hasFilters = filters.length > 0;
  const toggle = (value: string, checked: boolean) =>
    onFiltersChange(toggleFilter(filters, value, checked));

  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`${isOpenOnMobile ? "block" : "hidden"} rounded-lg border border-line-soft bg-surface p-5 lg:sticky lg:top-24 lg:block`}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={`${id}-title`} className="text-title-3 text-forest">
          Filtros
        </h2>
        {hasFilters && (
          <button
            type="button"
            onClick={() => onFiltersChange([])}
            className="rounded-sm text-label text-terracotta transition-colors hover:text-terracotta-700 focus-visible:shadow-focus focus-visible:outline-none"
          >
            Limpiar
          </button>
        )}
      </div>

      <div className="mt-5 flex flex-col gap-6">
        <ChipGroup
          legend="Tipo de comida"
          options={cuisineOptions}
          type="checkbox"
          name="cuisine"
          isChecked={(value) => filters.includes(value)}
          onChange={toggle}
        />
        <ChipGroup
          legend="Tipo de envase"
          options={packagingOptions}
          type="checkbox"
          name="packaging"
          isChecked={(value) => filters.includes(value)}
          onChange={toggle}
        />
        {/* Single choice: picking a seal replaces the other filters. */}
        <ChipGroup
          legend="Sello de sustentabilidad"
          options={sealOptions}
          type="radio"
          name="seal"
          isChecked={(value) => filters.includes(value)}
          onChange={(value) => onFiltersChange([value])}
        />
      </div>
    </section>
  );
}
