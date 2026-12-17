import Image from "next/image";

export type Corner = "top-left" | "top-right" | "bottom-left" | "bottom-right";
type DecorSize = "sm" | "md" | "lg";

const sources: Record<Corner, { width: number; height: number; position: string }> = {
  "top-left": { width: 214, height: 255, position: "top-0 left-0" },
  "top-right": { width: 236, height: 294, position: "top-0 right-0" },
  "bottom-left": { width: 256, height: 256, position: "bottom-0 left-0" },
  "bottom-right": { width: 222, height: 241, position: "right-0 bottom-0" },
};

// Never wider than the source file (the pieces are small and blur when scaled up).
const widths: Record<DecorSize, Record<Corner, string>> = {
  lg: {
    "top-left": "w-[clamp(120px,14vw,214px)]",
    "top-right": "w-[clamp(130px,15vw,236px)]",
    "bottom-left": "w-[clamp(140px,16vw,256px)]",
    "bottom-right": "w-[clamp(120px,14vw,222px)]",
  },
  md: {
    "top-left": "w-[clamp(100px,11vw,170px)]",
    "top-right": "w-[clamp(110px,12vw,185px)]",
    "bottom-left": "w-[clamp(110px,12vw,190px)]",
    "bottom-right": "w-[clamp(100px,11vw,175px)]",
  },
  sm: {
    "top-left": "w-24",
    "top-right": "w-26",
    "bottom-left": "w-28",
    "bottom-right": "w-24",
  },
};

type CornerDecorProps = {
  /** Which corners to decorate. */
  corners?: Corner[];
  size?: DecorSize;
  /** Extra classes for the layer, e.g. `hidden md:block`. */
  className?: string;
};

/**
 * Leaves and organic shapes growing from the corners of the parent, which
 * needs `relative overflow-hidden`; its content goes after it with `relative`.
 * For roomy, calm areas (hero, auth, 404, closing CTA), not for dense screens.
 */
export function CornerDecor({
  corners = ["top-left", "top-right", "bottom-left", "bottom-right"],
  size = "md",
  className = "",
}: CornerDecorProps) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {corners.map((corner) => {
        const { width, height, position } = sources[corner];
        return (
          <Image
            key={corner}
            src={`/images/decor/corner-${corner}.webp`}
            alt=""
            width={width}
            height={height}
            className={`absolute h-auto ${position} ${widths[size][corner]}`}
          />
        );
      })}
    </div>
  );
}
