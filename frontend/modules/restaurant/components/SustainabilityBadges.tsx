import type { ComponentType } from "react";
import { formatKg } from "@/shared/lib/format";
import type { SustainabilityBadge } from "@/shared/types/restaurant";

const badge =
  "inline-flex items-center gap-1.5 rounded-pill py-1 pr-2.5 pl-2 font-sans text-footer whitespace-nowrap";

export function BiodegradablePackagingBadge() {
  return (
    <span className={`${badge} text-eco-fg bg-eco-bg`}>
      <svg
        className="size-3.5 shrink-0"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 13c0-6 3-9 10-9 0 7-3 10-9 10"></path>
        <path d="M3 13l6-6"></path>
      </svg>
      Envase 100% biodegradable
    </span>
  );
}

export function ZeroEmissionDeliveryBadge() {
  return (
    <span className={`${badge} text-co2-fg bg-co2-bg`}>
      <svg
        className="size-3.5 shrink-0"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="4" cy="11.5" r="2.5"></circle>
        <circle cx="12" cy="11.5" r="2.5"></circle>
        <path d="M4 11.5l3-6h3l2 6M7 5.5h-1.5"></path>
      </svg>
      Entrega sin emisiones
    </span>
  );
}

export function EcoFriendlyBadge() {
  return (
    <span className={`${badge} text-olive-800 bg-olive-cream`}>
      Local eco-friendly
    </span>
  );
}

/** CO₂ avoided by all the delivered orders of a restaurant. */
export function Co2SavedBadge({ kg }: { kg: number }) {
  return (
    <span className={`${badge} text-teal-fg bg-teal-bg`}>
      <svg
        className="size-3.5 shrink-0"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M3 13c0-6 3-9 10-9 0 7-3 10-9 10" />
        <path d="M3 13l6-6" />
      </svg>
      {formatKg(kg)} kg de CO₂ ahorrados
    </span>
  );
}

/** Badge component per sustainability badge of a restaurant. */
export const badgeComponents: Record<SustainabilityBadge, ComponentType> = {
  biodegradable: BiodegradablePackagingBadge,
  sinEmisiones: ZeroEmissionDeliveryBadge,
  ecoFriendly: EcoFriendlyBadge,
};
