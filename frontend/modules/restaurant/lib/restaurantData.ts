import { useEffect, useState } from "react";
import { apiErrorMessage } from "@/shared/lib/api";
import {
  getMenu,
  getRestaurant,
  getRestaurants,
} from "@/shared/services/catalogService";
import type { MenuDish } from "@/shared/types/dish";
import type { Restaurant } from "@/shared/types/restaurant";

export type ExploreData = {
  restaurants: Restaurant[];
  loading: boolean;
  error: string | null;
};

/** Active restaurants of the catalog, for `/explore`. */
export function useExploreRestaurants(): ExploreData {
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

export type RestaurantDetailData =
  | { status: "loading" }
  | { status: "notFound" }
  | { status: "error"; message: string }
  | { status: "ready"; restaurant: Restaurant; dishes: MenuDish[] };

type LoadedDetail = { id: string; data: RestaurantDetailData };

/** A restaurant and its menu. Unknown and inactive restaurants are `notFound`. */
export function useRestaurantDetail(id: string): RestaurantDetailData {
  const [loaded, setLoaded] = useState<LoadedDetail | null>(null);

  useEffect(() => {
    let ignore = false;
    const finish = (data: RestaurantDetailData) => {
      if (!ignore) setLoaded({ id, data });
    };

    getRestaurant(id)
      .then(async (restaurant) => {
        if (!restaurant) return finish({ status: "notFound" });
        const dishes = await getMenu(restaurant.id);
        finish({ status: "ready", restaurant, dishes });
      })
      .catch((error) =>
        finish({ status: "error", message: apiErrorMessage(error) }),
      );

    return () => {
      ignore = true;
    };
  }, [id]);

  // While another id loads, the previous restaurant isn't shown.
  return loaded?.id === id ? loaded.data : { status: "loading" };
}
