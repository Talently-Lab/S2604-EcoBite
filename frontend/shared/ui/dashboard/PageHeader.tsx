import type { ReactNode } from "react";

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  description: string;
  /** Slot: main action of the page (e.g. "Agregar platillo"). */
  action?: ReactNode;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-footer tracking-[0.08em] text-eco-700 uppercase">
          {eyebrow}
        </p>
        <h1 className="mt-1 text-title-1 text-forest">{title}</h1>
        <p className="mt-1 text-body-small text-ink-2">{description}</p>
      </div>
      {action && (
        <div className="shrink-0 [&>*]:w-full sm:[&>*]:w-auto">{action}</div>
      )}
    </div>
  );
}
