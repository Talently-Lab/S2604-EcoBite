import { create } from "zustand";
import { persist } from "zustand/middleware";
import { mockRestaurants } from "../data/mockAdmin";
import type {
  ManagedRestaurant,
  RestaurantFormValues,
  RestaurantStatus,
} from "../types";

type RestaurantsState = {
  restaurants: ManagedRestaurant[];
  addRestaurant: (values: RestaurantFormValues) => void;
  updateRestaurant: (id: number, values: RestaurantFormValues) => void;
  setStatus: (id: number, status: RestaurantStatus) => void;
};

const nextId = (restaurants: ManagedRestaurant[]) =>
  restaurants.reduce((max, restaurant) => Math.max(max, restaurant.id), 0) + 1;

export const useRestaurantsStore = create<RestaurantsState>()(
  persist(
    (set) => ({
      restaurants: mockRestaurants,
      addRestaurant: (values) =>
        set(({ restaurants }) => ({
          restaurants: [
            {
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
      name: "ecobite-admin-restaurants",
      partialize: ({ restaurants }) => ({ restaurants }),
      skipHydration: true,
    },
  ),
);
