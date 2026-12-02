import type { ReactNode } from "react";

export type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "teal"
  | "neutral";

const toneClasses: Record<StatusTone, string> = {
  success: "bg-eco-bg text-eco-fg",
  warning: "bg-warn-bg text-warn-fg",
  danger: "bg-danger-bg text-danger",
  info: "bg-co2-bg text-co2-fg",
  teal: "bg-teal-bg text-teal-fg",
  neutral: "bg-surface-alt text-ink-2",
};

export function StatusPill({
  tone,
  children,
}: {
  tone: StatusTone;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill py-1 pr-2.5 pl-2 text-footer ${toneClasses[tone]}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
