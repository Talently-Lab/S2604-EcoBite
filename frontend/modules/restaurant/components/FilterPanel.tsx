"use client";

import { chipStyles } from "@/shared/ui/chipStyles";
import { IconCheck } from "@/shared/ui/icons";
import { sealOptions, toggleFilter, type Option } from "../lib/filters";

type FilterPanelProps = {
  id: string;
  /** Restaurant categories present in the catalog. */
  cuisineOptions: Option[];
  filters: string[];
  onFiltersChange: (filters: string[]) => void;
  /** Hidden below `lg` unless the mobile toggle opened it. */
  isOpenOnMobile: boolean;
};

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
          <label key={option.value} className={chipStyles.input}>
            <input
              type={type}
              name={name}
              value={option.value}
              checked={isChecked(option.value)}
              onChange={(event) => onChange(option.value, event.target.checked)}
              className="sr-only"
            />
            <IconCheck size={15} strokeWidth={2.4} className="hidden group-has-checked:block" />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FilterPanel({
  id,
  cuisineOptions,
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
        {cuisineOptions.length > 0 && (
          <ChipGroup
            legend="Tipo de comida"
            options={cuisineOptions}
            type="checkbox"
            name="cuisine"
            isChecked={(value) => filters.includes(value)}
            onChange={toggle}
          />
        )}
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
