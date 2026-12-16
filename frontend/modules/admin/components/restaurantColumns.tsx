import { badgeLabels } from "@/shared/lib/badges";
import { formatNumber } from "@/shared/lib/format";
import { EntityCell, StatusPill, type Column } from "@/shared/ui/dashboard";
import { IconStorefront } from "@/shared/ui/icons";
import {
  formatJoinedAt,
  restaurantStatusConfig,
  statusOf,
} from "../lib/restaurants";
import type { AdminRestaurant } from "../types";

export function RestaurantNameCell({
  restaurant,
  category,
}: {
  restaurant: AdminRestaurant;
  /** Category name, or empty string. */
  category: string;
}) {
  return (
    <EntityCell
      icon={<IconStorefront size={18} />}
      title={restaurant.name}
      subtitle={category || "Sin categoría"}
    />
  );
}

export function getRestaurantColumns(
  categoryName: (restaurant: AdminRestaurant) => string,
): Column<AdminRestaurant>[] {
  return [
    {
      key: "name",
      header: "Restaurante",
      hideOnMobile: true,
      cell: (restaurant) => (
        <RestaurantNameCell
          restaurant={restaurant}
          category={categoryName(restaurant)}
        />
      ),
    },
    {
      key: "email",
      header: "Email",
      cell: (restaurant) =>
        restaurant.contactEmail || <span className="text-ink-3">—</span>,
    },
    {
      key: "zone",
      header: "Zona",
      cell: (restaurant) =>
        restaurant.zone || <span className="text-ink-3">Sin zona</span>,
    },
    {
      key: "badges",
      header: "Insignias",
      cell: (restaurant) =>
        restaurant.badges.length === 0 ? (
          <span className="text-ink-3">Sin insignias</span>
        ) : (
          <span className="flex flex-wrap gap-1.5">
            {restaurant.badges.map((badge) => (
              <StatusPill key={badge} tone="teal">
                {badgeLabels[badge]}
              </StatusPill>
            ))}
          </span>
        ),
    },
    {
      key: "status",
      header: "Estado",
      cell: (restaurant) => {
        const { label, tone } = restaurantStatusConfig[statusOf(restaurant)];
        return <StatusPill tone={tone}>{label}</StatusPill>;
      },
    },
    {
      key: "orders",
      header: "Pedidos",
      align: "right",
      cell: (restaurant) => formatNumber(restaurant.orders),
    },
    {
      key: "joinedAt",
      header: "Ingreso",
      cell: (restaurant) => formatJoinedAt(restaurant.joinedAt),
    },
  ];
}
