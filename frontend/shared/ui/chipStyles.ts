/**
 * Filter chips. The active one is filled in forest green (with a check), so
 * it reads at a glance; the rest stay white.
 */
const chipBase =
  "inline-flex cursor-pointer items-center gap-1.5 rounded-pill border px-3.5 py-2 text-body-small font-semibold whitespace-nowrap transition-colors select-none";

const chipIdle =
  "border-line-soft bg-surface text-ink hover:border-forest-2 hover:text-forest";

export const chipStyles = {
  /** For a <button aria-pressed>. */
  idle: `${chipBase} ${chipIdle} focus-visible:shadow-focus focus-visible:outline-none`,
  active: `${chipBase} border-forest bg-forest text-white focus-visible:shadow-focus focus-visible:outline-none`,
  /** For a <label> wrapping a visually hidden checkbox or radio. */
  input: `group ${chipBase} ${chipIdle} has-checked:border-forest has-checked:bg-forest has-checked:text-white has-focus-visible:shadow-focus`,
} as const;
