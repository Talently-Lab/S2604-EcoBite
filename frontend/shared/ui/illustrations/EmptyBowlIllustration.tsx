type EmptyBowlIllustrationProps = {
  className?: string;
};

export function EmptyBowlIllustration({
  className,
}: EmptyBowlIllustrationProps) {
  return (
    <svg
      viewBox="0 0 520 280"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Left and right "4" */}
      <text
        x="88"
        y="208"
        textAnchor="middle"
        fill="#174033"
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          fontSize: 210,
          letterSpacing: "-0.04em",
        }}
      >
        4
      </text>
      <text
        x="432"
        y="208"
        textAnchor="middle"
        fill="#174033"
        style={{
          fontFamily: "var(--font-display)",
          fontWeight: 800,
          fontSize: 210,
          letterSpacing: "-0.04em",
        }}
      >
        4
      </text>

      {/* Bowl (the zero) */}
      <g transform="translate(260 140)">
        {/* Shadow */}
        <ellipse cx="8" cy="12" rx="96" ry="96" fill="#174033" opacity="0.12" />

        {/* Kraft rim */}
        <circle r="94" fill="#CEAD89" />
        <circle r="92" stroke="#E6D2B6" strokeWidth="3" />
        {/* Paper fibers on the rim */}
        <g fill="#B8936C" opacity="0.7">
          <circle cx="-62" cy="-58" r="2" />
          <circle cx="70" cy="-48" r="1.6" />
          <circle cx="82" cy="20" r="2" />
          <circle cx="-84" cy="12" r="1.6" />
          <circle cx="-30" cy="84" r="2" />
          <circle cx="44" cy="78" r="1.6" />
          <circle cx="8" cy="-86" r="1.6" />
        </g>

        {/* Inner wall and empty bottom */}
        <circle r="76" fill="#B8936C" />
        <circle cx="3" cy="4" r="64" fill="#F4EFE3" />
        <path
          d="M-50 -30a64 64 0 0 1 72-30"
          stroke="#FFFFFF"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.7"
        />

        {/* Crumbs */}
        <g fill="#CEAD89">
          <circle cx="-22" cy="28" r="3" />
          <circle cx="-12" cy="36" r="2" />
          <circle cx="30" cy="-14" r="2.4" />
          <circle cx="36" cy="30" r="1.8" />
        </g>

        {/* Lonely leaf */}
        <g transform="rotate(-24 10 8)">
          <path
            d="M-14 8c10-22 34-26 50-16-12 20-34 26-50 16Z"
            fill="#4CB959"
          />
          <path
            d="M-14 8c14-4 28-8 50-16"
            stroke="#2D6A4F"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      </g>

      {/* Fork resting beside the bowl */}
      <g
        transform="translate(368 222) rotate(-28)"
        stroke="#2D6A4F"
        strokeWidth="5"
        strokeLinecap="round"
      >
        <path d="M0 0v-62" />
        <path d="M-9 -62v-22M0 -62v-24M9 -62v-22" strokeWidth="3.5" />
        <path d="M-9 -62c0 6 4 9 9 9s9-3 9-9" strokeWidth="3.5" />
      </g>
    </svg>
  );
}
