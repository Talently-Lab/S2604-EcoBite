import type { SustainabilityBadge } from "@/shared/types/restaurant";

/** Front badge → value of `badge_sustentabilidad` in the backend. */
export const badgeApiValues: Record<SustainabilityBadge, string> = {
  biodegradable: "biodegradable",
  sinEmisiones: "SinEmisiones",
  ecoFriendly: "ecofriendly",
};

/** Same texts as the badges of the catalog. */
export const badgeLabels: Record<SustainabilityBadge, string> = {
  biodegradable: "Envase 100% biodegradable",
  sinEmisiones: "Entrega sin emisiones",
  ecoFriendly: "Local eco-friendly",
};

export const sustainabilityBadges = Object.keys(
  badgeApiValues,
) as SustainabilityBadge[];

const badgesByApiValue = new Map(
  sustainabilityBadges.map((badge) => [
    badgeApiValues[badge].toLowerCase(),
    badge,
  ]),
);

/**
 * Reads `badge_sustentabilidad`: a JSON array (`["biodegradable"]`) that the
 * database driver may send as text or already parsed. Unknown values are skipped.
 */
export function parseBadges(value: unknown): SustainabilityBadge[] {
  let list = value;
  if (typeof value === "string") {
    try {
      list = JSON.parse(value);
    } catch {
      list = [value];
    }
  }
  if (typeof list === "string") list = [list];
  if (!Array.isArray(list)) return [];

  const badges = list
    .map((item) =>
      typeof item === "string" ? badgesByApiValue.get(item.toLowerCase()) : undefined,
    )
    .filter((badge): badge is SustainabilityBadge => badge !== undefined);
  return [...new Set(badges)];
}
