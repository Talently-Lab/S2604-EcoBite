import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockDishes } from "@/shared/mocks/dishes";
import type { Dish } from "@/shared/types/dish";

export type DishValues = Omit<Dish, "id" | "restaurantId">;

type DishesState = {
  dishes: Dish[];
  addDish: (restaurantId: number, values: DishValues) => void;
  updateDish: (id: number, values: DishValues) => void;
  setAvailability: (id: number, available: boolean) => void;
  removeDish: (id: number) => void;
  clearMaterial: (materialId: number) => void;
};

const nextId = (dishes: Dish[]) =>
  dishes.reduce((max, dish) => Math.max(max, dish.id), 0) + 1;

const patch = (dishes: Dish[], id: number, changes: Partial<Dish>) =>
  dishes.map((dish) => (dish.id === id ? { ...dish, ...changes } : dish));

const seedById = new Map(mockDishes.map((dish) => [dish.id, dish]));

/**
 * Fills the photo of seed dishes saved without one (the v1 seed had several
 * dishes without photo). Keeps every other change made in the portal.
 */
function withSeedPhotos(dishes: Dish[] = []): Dish[] {
  return dishes.map((dish) => {
    const seed = seedById.get(dish.id);
    // Same id and restaurant: it's the seed dish (ids can be reused after a delete).
    const isSeed = seed?.restaurantId === dish.restaurantId;
    return dish.imageUrl || !isSeed ? dish : { ...dish, imageUrl: seed.imageUrl };
  });
}

export const useDishesStore = create<DishesState>()(
  persist(
    (set) => ({
      dishes: mockDishes,
      addDish: (restaurantId, values) =>
        set(({ dishes }) => ({
          dishes: [{ ...values, restaurantId, id: nextId(dishes) }, ...dishes],
        })),
      updateDish: (id, values) =>
        set(({ dishes }) => ({ dishes: patch(dishes, id, values) })),
      setAvailability: (id, available) =>
        set(({ dishes }) => ({ dishes: patch(dishes, id, { available }) })),
      removeDish: (id) =>
        set(({ dishes }) => ({
          dishes: dishes.filter((dish) => dish.id !== id),
        })),
      clearMaterial: (materialId) =>
        set(({ dishes }) => ({
          dishes: dishes.map((dish) =>
            dish.materialId === materialId
              ? { ...dish, materialId: null }
              : dish,
          ),
        })),
    }),
    {
      name: "ecobite-dishes",
      // v2: every seed dish has a photo. Browsers that saved v1 get them in `migrate`.
      version: 2,
      partialize: ({ dishes }) => ({ dishes }),
      migrate: (persisted, version) => {
        const state = persisted as Pick<DishesState, "dishes">;
        if (version < 2) return { ...state, dishes: withSeedPhotos(state.dishes) };
        return state;
      },
      skipHydration: true,
    },
  ),
);
