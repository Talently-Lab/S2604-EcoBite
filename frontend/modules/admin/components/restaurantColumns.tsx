import { formatNumber } from "@/shared/lib/format";
import { EntityCell, StatusPill, type Column } from "@/shared/ui/dashboard";
import { IconStorefront } from "@/shared/ui/icons";
import { formatJoinedAt, restaurantStatusConfig } from "../lib/restaurants";
import type { CatalogRestaurant } from "@/shared/types/restaurant";

export function RestaurantNameCell({
  restaurant,
}: {
  restaurant: CatalogRestaurant;
}) {
  return (
    <EntityCell
      icon={<IconStorefront size={18} />}
      title={restaurant.name}
      subtitle={restaurant.category}
    />
  );
}

export function getRestaurantColumns(
  coverageZones: string[],
): Column<CatalogRestaurant>[] {
  return [
    {
      key: "name",
      header: "Restaurante",
      hideOnMobile: true,
      cell: (restaurant) => <RestaurantNameCell restaurant={restaurant} />,
    },
    {
      key: "zone",
      header: "Zona",
      cell: (restaurant) =>
        coverageZones.includes(restaurant.zone) ? (
          restaurant.zone
        ) : (
          <span>
            {restaurant.zone}
            <span className="block text-footer font-normal text-warn-fg">
              Fuera de cobertura
            </span>
          </span>
        ),
    },
    {
      key: "certification",
      header: "Sello EcoBite",
      cell: (restaurant) =>
        restaurant.certified ? (
          <StatusPill tone="teal">Certificado</StatusPill>
        ) : (
          <StatusPill tone="info">En revisión</StatusPill>
        ),
    },
    {
      key: "status",
      header: "Estado",
      cell: (restaurant) => {
        const { label, tone } = restaurantStatusConfig[restaurant.status];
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
