import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockCatalogRestaurants } from "@/shared/mocks/restaurants";
import type {
  CatalogRestaurant,
  RestaurantFormValues,
  RestaurantStatus,
} from "@/shared/types/restaurant";

type CatalogState = {
  restaurants: CatalogRestaurant[];
  addRestaurant: (values: RestaurantFormValues) => void;
  updateRestaurant: (id: number, values: RestaurantFormValues) => void;
  setStatus: (id: number, status: RestaurantStatus) => void;
};

const nextId = (restaurants: CatalogRestaurant[]) =>
  restaurants.reduce((max, restaurant) => Math.max(max, restaurant.id), 0) + 1;

const newRestaurantDefaults = {
  rating: 0,
  co2PerOrderGrams: 300,
  sustainabilityBadge: "ecoFriendly",
  packagingType: "compostable",
  cuisine: "",
  description: "",
  address: "",
} satisfies Partial<CatalogRestaurant>;

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set) => ({
      restaurants: mockCatalogRestaurants,
      addRestaurant: (values) =>
        set(({ restaurants }) => ({
          restaurants: [
            {
              ...newRestaurantDefaults,
              ...values,
              id: nextId(restaurants),
              status: "active",
              orders: 0,
              joinedAt: new Date().toISOString().slice(0, 10),
            },
            ...restaurants,
          ],
        })),
      updateRestaurant: (id, values) =>
        set(({ restaurants }) => ({
          restaurants: restaurants.map((restaurant) =>
            restaurant.id === id ? { ...restaurant, ...values } : restaurant,
          ),
        })),
      setStatus: (id, status) =>
        set(({ restaurants }) => ({
          restaurants: restaurants.map((restaurant) =>
            restaurant.id === id ? { ...restaurant, status } : restaurant,
          ),
        })),
    }),
    {
      name: "ecobite-catalog",
      version: 1,
      partialize: ({ restaurants }) => ({ restaurants }),
      skipHydration: true,
    },
  ),
);
