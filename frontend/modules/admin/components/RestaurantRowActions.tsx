import { RowActionButton } from "@/shared/ui/dashboard";
import { IconCheck, IconEdit, IconPause } from "@/shared/ui/icons";
import type { AdminRestaurant } from "../types";

type RestaurantRowActionsProps = {
  restaurant: AdminRestaurant;
  onActivate: (restaurant: AdminRestaurant) => void;
  onDeactivate: (restaurant: AdminRestaurant) => void;
  onEdit: (restaurant: AdminRestaurant) => void;
};

/** Activate or deactivate, plus category and badges. */
export function RestaurantRowActions({
  restaurant,
  onActivate,
  onDeactivate,
  onEdit,
}: RestaurantRowActionsProps) {
  return (
    <>
      {restaurant.active ? (
        <RowActionButton
          icon={<IconPause size={18} />}
          label={`Desactivar ${restaurant.name}`}
          title="Desactivar"
          tone="danger"
          onClick={() => onDeactivate(restaurant)}
        />
      ) : (
        <RowActionButton
          icon={<IconCheck size={18} />}
          label={`Activar ${restaurant.name}`}
          title="Activar"
          onClick={() => onActivate(restaurant)}
        />
      )}
      <RowActionButton
        icon={<IconEdit size={18} />}
        label={`Categoría e insignias de ${restaurant.name}`}
        title="Categoría e insignias"
        onClick={() => onEdit(restaurant)}
      />
    </>
  );
}
