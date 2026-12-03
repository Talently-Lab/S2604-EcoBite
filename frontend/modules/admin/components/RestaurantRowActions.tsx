import { RowActionButton } from "@/shared/ui/dashboard";
import { IconEdit } from "@/shared/ui/icons";
import { restaurantStatusAction } from "../lib/restaurants";
import type { CatalogRestaurant } from "@/shared/types/restaurant";

type RestaurantRowActionsProps = {
  restaurant: CatalogRestaurant;
  onActivate: (restaurant: CatalogRestaurant) => void;
  onSuspend: (restaurant: CatalogRestaurant) => void;
  onEdit: (restaurant: CatalogRestaurant) => void;
};

/** Status change for the row's current status, plus edit. */
export function RestaurantRowActions({
  restaurant,
  onActivate,
  onSuspend,
  onEdit,
}: RestaurantRowActionsProps) {
  const { verb, title, Icon, tone, intent } =
    restaurantStatusAction[restaurant.status];
  const handlers = { activate: onActivate, suspend: onSuspend };

  return (
    <>
      <RowActionButton
        icon={<Icon size={18} />}
        label={`${verb} ${restaurant.name}`}
        title={title}
        tone={tone}
        onClick={() => handlers[intent](restaurant)}
      />
      <RowActionButton
        icon={<IconEdit size={18} />}
        label={`Editar ${restaurant.name}`}
        title="Editar"
        onClick={() => onEdit(restaurant)}
      />
    </>
  );
}
