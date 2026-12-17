import type { ReactNode } from "react";
import { IconLeaf } from "./icons";

/** CO₂ saving shown over a restaurant photo, bottom left. */
export function Co2PhotoBadge({ children }: { children: ReactNode }) {
  return (
    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-pill bg-forest/90 py-1.5 pr-3 pl-2.5 text-label whitespace-nowrap text-white backdrop-blur-sm">
      <IconLeaf size={16} className="text-mint" />
      {children}
    </span>
  );
}

/** Surface shared by every restaurant card (landing and catalog) and its skeleton. */
export const restaurantCardSurface =
  "group flex h-full flex-col overflow-hidden rounded-lg border border-line-soft/60 bg-white shadow-[0_6px_20px_rgba(35,58,41,0.06)]";

/** Hover for a card that is a link: a green ring and the photo zooms (`group-hover:scale-105`), no lift. */
export const restaurantCardInteractive = `${restaurantCardSurface} transition-shadow duration-200 hover:shadow-[0_14px_30px_rgba(35,58,41,0.1)] hover:ring-2 hover:ring-forest-2`;
