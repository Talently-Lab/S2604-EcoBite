import type { ReactNode } from "react";

/**
 * Final period of a headline: tucked against the word and in the accent color.
 * Terracotta by default; dark sections switch it with `[--brand-dot:…]`.
 */
export function BrandDot() {
  return <span className="brand-dot">.</span>;
}

/** Hand-drawn underline for the key word of a headline. */
export function Scribble({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg
        viewBox="0 0 200 14"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[0.18em] -left-[2%] h-[0.24em] w-[104%] text-leaf"
      >
        <path
          d="M3 9C48 3 120 2 197 7"
          fill="none"
          stroke="currentColor"
          strokeWidth="4.5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}

type EyebrowProps = {
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
};

/** Small uppercase label above a headline. */
export function Eyebrow({ children, tone = "dark", className = "" }: EyebrowProps) {
  return (
    <p
      className={`inline-flex items-center gap-2 text-footer tracking-[0.12em] uppercase ${tone === "dark" ? "text-forest-2" : "text-mint"} ${className}`}
    >
      {children}
    </p>
  );
}
