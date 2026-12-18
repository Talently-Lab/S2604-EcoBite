/** Sustainability badge (`badge_sustentabilidad`), assigned by the admin. */
export type SustainabilityBadge = "biodegradable" | "sinEmisiones" | "ecoFriendly";

/** Opening hours of one day, `HH:mm` local time. */
export interface DayHours {
  openingTime: string;
  /** May be earlier than `openingTime` (closes after midnight). */
  closingTime: string;
}

/**
 * Hours of the week: index 0 is Monday and 6 is Sunday (`dia_semana`).
 * `null` = no hours loaded for that day: the restaurant counts as closed.
 */
export type WeeklySchedule = (DayHours | null)[];

/** A restaurant as customers see it (`/explore`, detail page, cart). */
export interface Restaurant {
  id: number;
  name: string;
  /** Empty string = no image (a placeholder is shown). */
  imageUrl: string;
  /** Restaurant category (`categoria`). Empty string = none assigned. */
  cuisine: string;
  description: string;
  address: string;
  /** Badges the admin assigned, in their order. Empty = none. */
  sustainabilityBadges: SustainabilityBadge[];
  /** CO₂ avoided by all of its delivered orders, in kg. */
  co2SavedKg: number;
  schedule: WeeklySchedule;
}
