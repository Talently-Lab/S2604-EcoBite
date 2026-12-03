"use client";

import { useEffect, type ReactNode } from "react";
import { restaurantDashboardRoutes } from "@/shared/config/routes";
import {
  DashboardShell,
  type DashboardNavGroup,
} from "@/shared/layout/DashboardShell";
import {
  IconDish,
  IconReceipt,
  IconRecycle,
  IconUsers,
} from "@/shared/ui/icons";
import { MOCK_PORTAL_RESTAURANT_ID } from "@/shared/mocks/restaurants";
import { rehydrateSharedStores, useCatalogStore } from "@/shared/stores";

const navGroups: DashboardNavGroup[] = [
  {
    caption: "Operaciones",
    items: [
      {
        href: restaurantDashboardRoutes.orders,
        label: "Pedidos",
        icon: <IconReceipt size={18} />,
      },
    ],
  },
  {
    caption: "Gestión del catálogo",
    items: [
      {
        href: restaurantDashboardRoutes.dishes,
        label: "Platillos",
        icon: <IconDish size={18} />,
      },
      {
        href: restaurantDashboardRoutes.materials,
        label: "Materiales eco",
        icon: <IconRecycle size={18} />,
      },
    ],
  },
  {
    caption: "Comunidad",
    items: [
      {
        href: restaurantDashboardRoutes.customers,
        label: "Clientes",
        icon: <IconUsers size={18} />,
      },
    ],
  },
];

export function RestaurantDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const restaurantName = useCatalogStore(
    (state) =>
      state.restaurants.find(
        (restaurant) => restaurant.id === MOCK_PORTAL_RESTAURANT_ID,
      )?.name ?? "Mi restaurante",
  );

  useEffect(() => {
    rehydrateSharedStores();
  }, []);

  return (
    <DashboardShell
      workspace="Portal restaurante"
      navGroups={navGroups}
      profile={{ name: restaurantName, role: "Restaurante" }}
    >
      {children}
    </DashboardShell>
  );
}
