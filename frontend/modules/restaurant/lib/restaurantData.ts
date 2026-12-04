import { useEffect, useMemo, useState } from "react";
import { USE_MOCKS } from "@/shared/config/env";
import { usePersistHydrated } from "@/shared/lib/usePersistHydrated";
import { useCatalogStore, useDishesStore } from "@/shared/stores";
import type { Dish } from "@/shared/types/dish";
import type { CatalogRestaurant } from "@/shared/types/restaurant";
import { getRestaurants } from "../services/restaurantService";
import type { Restaurant } from "../types";

export type ExploreData = {
  restaurants: Restaurant[];
  loading: boolean;
  error: string | null;
};

function toExploreRestaurant(restaurant: CatalogRestaurant): Restaurant {
  return {
    id: String(restaurant.id),
    name: restaurant.name,
    imageUrl: restaurant.imageUrl,
    day: "Todos los días",
    openingTime: restaurant.openingTime,
    closingTime: restaurant.closingTime,
    metadata: {
      cuisine: restaurant.cuisine,
      sustainabilityBadge: restaurant.sustainabilityBadge,
      co2Saved: String(restaurant.co2PerOrderGrams),
      rating: restaurant.rating,
      packagingType: restaurant.packagingType,
    },
  };
}

function useMockExploreRestaurants(): ExploreData {
  const catalog = useCatalogStore((state) => state.restaurants);
  const hydrated = usePersistHydrated(useCatalogStore);
  const restaurants = useMemo(
    () =>
      catalog
        .filter((restaurant) => restaurant.status === "active")
        .map(toExploreRestaurant),
    [catalog],
  );

  return { restaurants, loading: !hydrated, error: null };
}

function useApiExploreRestaurants(): ExploreData {
  const [data, setData] = useState<ExploreData>({
    restaurants: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let ignore = false;
    getRestaurants()
      .then((restaurants) => {
        if (!ignore) setData({ restaurants, loading: false, error: null });
      })
      .catch(() => {
        if (!ignore)
          setData({
            restaurants: [],
            loading: false,
            error: "No pudimos cargar los restaurantes",
          });
      });
    return () => {
      ignore = true;
    };
  }, []);

  return data;
}

export const useExploreRestaurants = USE_MOCKS
  ? useMockExploreRestaurants
  : useApiExploreRestaurants;

export type RestaurantDetailData =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error"; message: string }
  | { status: "ready"; restaurant: CatalogRestaurant; dishes: Dish[] };

function useMockRestaurantDetail(id: string): RestaurantDetailData {
  const catalog = useCatalogStore((state) => state.restaurants);
  const allDishes = useDishesStore((state) => state.dishes);
  const catalogHydrated = usePersistHydrated(useCatalogStore);
  const dishesHydrated = usePersistHydrated(useDishesStore);

  return useMemo(() => {
    if (!catalogHydrated || !dishesHydrated) return { status: "loading" };
    // Unknown and non-active restaurants (pending, suspended) look the same to customers.
    const restaurant = catalog.find(
      (item) => String(item.id) === id && item.status === "active",
    );
    if (!restaurant) return { status: "notFound" };
    const dishes = allDishes.filter(
      (dish) => dish.restaurantId === restaurant.id && dish.available,
    );
    return { status: "ready", restaurant, dishes };
  }, [catalog, allDishes, catalogHydrated, dishesHydrated, id]);
}

function useApiRestaurantDetail(id: string): RestaurantDetailData {
  // TODO: integrate GET /restaurants/:id and GET /restaurants/:id/menu
  void id;
  return {
    status: "error",
    message:
      "El detalle del restaurante todavía no está conectado con el servidor.",
  };
}

export const useRestaurantDetail = USE_MOCKS
  ? useMockRestaurantDetail
  : useApiRestaurantDetail;
