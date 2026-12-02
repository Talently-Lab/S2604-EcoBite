import { createMockStore } from "@/shared/lib/createMockStore";
import { mockDishes, mockMaterials } from "../data/mockDashboard";

export const useDishes = createMockStore(
  "ecobite-restaurant-dishes",
  mockDishes,
);

/** Eco packaging inventory of the logged-in restaurant (mock, UI only). */
export const useMaterials = createMockStore(
  "ecobite-restaurant-materials",
  mockMaterials,
);

export function nextId(records: { id: number }[]) {
  return records.reduce((max, record) => Math.max(max, record.id), 0) + 1;
}
