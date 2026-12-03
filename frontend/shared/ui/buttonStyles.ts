/**
 * Reusable button classes for <Link> and <button>.
 * Exported as strings so the style isn't tied to a specific component.
 * Hover and active only darken the background (no lift or scale).
 */
export const buttonBase =
  "inline-flex items-center justify-center gap-2.5 rounded-[13px] px-5 py-3.5 text-button whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyles = {
  primary: `${buttonBase} bg-terracotta text-white hover:bg-terracotta-700 active:bg-terracotta-800`,
  quiet: `${buttonBase} text-forest hover:bg-forest/5 active:bg-forest/10`,
  light: `${buttonBase} bg-white text-forest hover:bg-mint-pale active:bg-eco-200`,
  outline: `${buttonBase} border-[1.5px] border-forest/25 text-forest hover:border-forest hover:bg-forest/5 active:bg-forest/10`,
} as const;
