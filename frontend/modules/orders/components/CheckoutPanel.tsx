import type { ReactNode } from "react";

type CheckoutPanelProps = {
  step: number;
  title: string;
  description: string;
  children: ReactNode;
};

export function CheckoutPanel({
  step,
  title,
  description,
  children,
}: CheckoutPanelProps) {
  return (
    <section className="rounded-lg border border-line-soft bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-forest text-label text-white">
          {step}
        </span>
        <div>
          <h2 className="text-title-3 text-forest">{title}</h2>
          <p className="text-body-small text-ink-2">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
