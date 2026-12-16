import type { ReactNode } from "react";
import type { LegalSection } from "../types";
import { LegalToc } from "./LegalToc";

type LegalDocumentProps = {
  title: string;
  /** ISO date of the current version (`2026-12-16`). */
  updatedAt: string;
  intro: ReactNode;
  sections: LegalSection[];
};

/** Styles the plain HTML of the sections' bodies, so the data stays readable. */
const proseStyles = [
  "text-body text-ink-2",
  "[&_p]:mt-3 [&_p]:max-w-170",
  "[&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-title-3 [&_h3]:text-forest",
  "[&_ul]:mt-3 [&_ul]:grid [&_ul]:max-w-170 [&_ul]:list-disc [&_ul]:gap-1.5 [&_ul]:pl-5",
  "[&_ol]:mt-3 [&_ol]:grid [&_ol]:max-w-170 [&_ol]:list-decimal [&_ol]:gap-1.5 [&_ol]:pl-5",
  "[&_li]:marker:text-forest-2",
  "[&_strong]:font-semibold [&_strong]:text-ink",
  "[&_a]:font-medium [&_a]:text-eco-700 [&_a]:underline-offset-2 hover:[&_a]:underline",
].join(" ");

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function LegalDocument({
  title,
  updatedAt,
  intro,
  sections,
}: LegalDocumentProps) {
  return (
    <div className="mx-auto w-full max-w-295 px-6 py-10 lg:py-14">
      <header className="max-w-190">
        <h1 className="mt-2 font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.1] font-bold tracking-tight text-balance text-forest">
          {title}
        </h1>
        <p className="mt-3 text-body-small text-ink-3">
          Última actualización:{" "}
          <time dateTime={updatedAt}>
            {dateFormatter.format(new Date(updatedAt))}
          </time>
        </p>
        <div className="mt-6 rounded-lg border border-mint bg-mint-pale/60 px-5 py-4 text-body-small text-forest">
          {intro}
        </div>
      </header>

      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start lg:gap-14">
        <LegalToc items={sections.map(({ id, title }) => ({ id, title }))} />

        <article className="flex flex-col gap-12">
          {sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`${section.id}-title`}
            >
              <h2
                id={`${section.id}-title`}
                className="font-display text-title-2 text-forest"
              >
                {index + 1}. {section.title}
              </h2>
              <div className={proseStyles}>{section.body}</div>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
