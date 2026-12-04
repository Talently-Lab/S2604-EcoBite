/** Button classes for dashboard screens (compact, operational look). */
const focus = "focus-visible:outline-none focus-visible:shadow-focus";
const base = `inline-flex items-center justify-center gap-2 rounded-md px-4 h-10 text-body-small font-semibold whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;

export const dashboardButton = {
  primary: `${base} bg-eco-700 text-white hover:bg-eco-800 active:bg-eco-900`,
  outline: `${base} border border-line-soft bg-surface text-ink hover:border-eco-700 hover:bg-eco-100 hover:text-eco-700 active:bg-eco-200`,
  ghost: `${base} text-ink-2 hover:bg-surface-alt hover:text-ink active:bg-line-soft`,
  danger: `${base} bg-danger text-white hover:bg-danger-hover active:bg-danger-active`,
  /** Square icon-only button; always pair with an aria-label. */
  icon: `inline-flex size-9 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-surface-alt hover:text-ink active:bg-line-soft ${focus}`,
  iconDanger: `inline-flex size-9 shrink-0 items-center justify-center rounded-md text-ink-2 transition-colors hover:bg-danger-bg hover:text-danger active:bg-danger/15 ${focus}`,
} as const;
