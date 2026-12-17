import type { ReactNode } from "react";
import { Eyebrow } from "@/shared/ui/typography";

type SectionHeadingProps = {
  /** Headline in a single color. Mark its key word with `<Scribble>` and end it with `<BrandDot />`. */
  title: ReactNode;
  /** Small uppercase label above the title. */
  eyebrow?: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  id?: string;
};

export function SectionHeading({ title, eyebrow, tone = "dark", align = "left", id }: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={centered ? "flex flex-col items-center text-center" : undefined}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <h2
        id={id}
        className={`font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.15] font-bold tracking-tight text-balance ${eyebrow ? "mt-3" : ""} ${
          tone === "dark" ? "text-forest" : "text-white [--brand-dot:var(--color-mint)]"
        }`}
      >
        {title}
      </h2>
    </div>
  );
}
