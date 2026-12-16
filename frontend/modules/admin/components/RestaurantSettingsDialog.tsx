"use client";

import { useId, useState, type FormEvent } from "react";
import { badgeLabels, sustainabilityBadges } from "@/shared/lib/badges";
import type { SustainabilityBadge } from "@/shared/types/restaurant";
import {
  Dialog,
  FormField,
  dashboardButton,
  fieldControlClasses,
} from "@/shared/ui/dashboard";
import type { AdminRestaurant, RestaurantCategory } from "../types";

export type RestaurantSettings = {
  categoryId: number | null;
  badges: SustainabilityBadge[];
};

type RestaurantSettingsDialogProps = {
  restaurant: AdminRestaurant;
  categories: RestaurantCategory[];
  saving: boolean;
  onClose: () => void;
  onSave: (values: RestaurantSettings) => void;
};

const badgeHints: Record<SustainabilityBadge, string> = {
  biodegradable: "Todos sus envases son biodegradables.",
  sinEmisiones: "Reparte en bicicleta o vehículos eléctricos.",
  ecoFriendly: "Cumple las prácticas sustentables de EcoBite.",
};

/**
 * Category and sustainability badges of a restaurant: what the admin can
 * change. The rest of the profile is edited by the restaurant itself.
 */
export function RestaurantSettingsDialog({
  restaurant,
  categories,
  saving,
  onClose,
  onSave,
}: RestaurantSettingsDialogProps) {
  const formId = useId();
  const [categoryId, setCategoryId] = useState(
    restaurant.categoryId === null ? "" : String(restaurant.categoryId),
  );
  const [badges, setBadges] = useState(restaurant.badges);

  function toggleBadge(badge: SustainabilityBadge, checked: boolean) {
    setBadges((current) =>
      checked
        ? sustainabilityBadges.filter(
            (item) => item === badge || current.includes(item),
          )
        : current.filter((item) => item !== badge),
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    onSave({
      categoryId: categoryId ? Number(categoryId) : null,
      badges,
    });
  }

  return (
    <Dialog
      open
      onClose={onClose}
      eyebrow="Gestión de locales"
      title={restaurant.name}
      description="Categoría e insignias de sustentabilidad. Los clientes ven la categoría y la primera insignia en el catálogo."
      footer={
        <>
          <button
            type="button"
            className={dashboardButton.outline}
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form={formId}
            className={dashboardButton.primary}
            disabled={saving}
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={handleSubmit}
        className="flex flex-col gap-4"
      >
        <FormField label="Categoría" htmlFor={`${formId}-category`}>
          <select
            id={`${formId}-category`}
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className={fieldControlClasses}
          >
            <option value="">Sin categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </FormField>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1.5 text-label text-ink">Insignias</legend>
          {sustainabilityBadges.map((badge) => {
            const id = `${formId}-${badge}`;
            return (
              <label
                key={badge}
                htmlFor={id}
                className="flex cursor-pointer items-start gap-3 rounded-md border border-line-soft p-3"
              >
                <input
                  id={id}
                  type="checkbox"
                  checked={badges.includes(badge)}
                  onChange={(event) => toggleBadge(badge, event.target.checked)}
                  className="mt-0.5 size-5 shrink-0 accent-eco-700"
                />
                <span>
                  <span className="block text-label text-ink">
                    {badgeLabels[badge]}
                  </span>
                  <span className="block text-footer font-normal text-ink-3">
                    {badgeHints[badge]}
                  </span>
                </span>
              </label>
            );
          })}
        </fieldset>
      </form>
    </Dialog>
  );
}
