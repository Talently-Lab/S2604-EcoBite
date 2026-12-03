import type { CartLine } from "@/shared/types/cart";

export type CartGroup = {
  restaurantId: number;
  restaurantName: string;
  lines: CartLine[];
};

/** Lines (of restaurants) grouped by restaurant, in the order they were added. */
export function groupCartLines(lines: CartLine[]): CartGroup[] {
  const groups = new Map<number, CartGroup>();
  for (const line of lines) {
    const group = groups.get(line.restaurantId);
    if (group) group.lines.push(line);
    else
      groups.set(line.restaurantId, {
        restaurantId: line.restaurantId,
        restaurantName: line.restaurantName,
        lines: [line],
      });
  }

  return [...groups.values()];
}
