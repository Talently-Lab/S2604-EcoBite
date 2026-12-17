import { useEffect, useState } from "react";
import { apiErrorMessage } from "@/shared/lib/api";
import { useRemoteData } from "@/shared/lib/useRemoteData";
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
  reload: () => void;
};

const NO_RESTAURANTS: Restaurant[] = [];

/** Active restaurants of the catalog, for `/explore`. */
export function useExploreRestaurants(): ExploreData {
  const { data, loading, error, reload } = useRemoteData(getRestaurants, "explore");
  return {
    restaurants: data ?? NO_RESTAURANTS,
    loading,
    error: error ? "No pudimos cargar los restaurantes." : null,
    reload,
  };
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
