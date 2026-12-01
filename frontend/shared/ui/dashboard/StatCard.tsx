import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  /** Highlights the card when the value needs attention. */
  emphasis?: "default" | "warning";
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  emphasis = "default",
}: StatCardProps) {
  const isWarning = emphasis === "warning";
  return (
    <article
      className={`flex items-start justify-between gap-3 rounded-lg border p-4 sm:p-5 ${
        isWarning
          ? "border-amber/60 bg-amber-soft"
          : "border-line-soft bg-surface"
      }`}
    >
      <div className="min-w-0">
        <p className="text-body-small text-ink-2">{label}</p>
        <p className="mt-1 font-display text-title-2 text-forest">{value}</p>
        {hint && (
          <p className="mt-0.5 text-footer font-normal text-ink-3">{hint}</p>
        )}
      </div>
      {icon && (
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-md ${
            isWarning ? "bg-white text-warn-fg" : "bg-mint-pale text-eco-700"
          }`}
        >
          {icon}
        </span>
      )}
    </article>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
      {children}
    </div>
  );
}
