import type { ReactNode } from "react";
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
import { mockRestaurantProfile } from "../data/mockDashboard";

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
  return (
    <DashboardShell
      workspace="Portal restaurante"
      navGroups={navGroups}
      profile={{ name: mockRestaurantProfile.name, role: "Restaurante" }}
    >
      {children}
    </DashboardShell>
  );
}
