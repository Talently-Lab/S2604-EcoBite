"use client";

import { useEffect, type ReactNode } from "react";
import { restaurantDashboardRoutes } from "@/shared/config/routes";
import {
  DashboardShell,
  type DashboardNavGroup,
} from "@/shared/layout/DashboardShell";
import { RequireSession } from "@/shared/layout/RequireSession";
import { SharedStoresHydrator } from "@/shared/layout/SharedStoresHydrator";
import {
  IconDish,
  IconReceipt,
  IconStorefront,
  IconUsers,
} from "@/shared/ui/icons";
import type { SessionUser } from "@/shared/types/session";
import { getMyRestaurant } from "../services/restaurantService";
import { useMyRestaurantStore } from "../stores/myRestaurantStore";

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
  {
    caption: "Mi restaurante",
    items: [
      {
        href: restaurantDashboardRoutes.profile,
        label: "Perfil y horarios",
        icon: <IconStorefront size={18} />,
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
    <>
      <SharedStoresHydrator />
      <RequireSession roles={["restaurante"]}>
        {(user) => <PortalShell user={user}>{children}</PortalShell>}
      </RequireSession>
    </>
  );
}

function PortalShell({
  user,
  children,
}: {
  user: SessionUser;
  children: ReactNode;
}) {
  const restaurantName = useMyRestaurantStore((state) => state.name);
  const setRestaurantName = useMyRestaurantStore((state) => state.setName);

  useEffect(() => {
    let active = true;
    getMyRestaurant()
      .then(({ name }) => {
        if (active) setRestaurantName(name);
      })
      .catch((error) => console.error("No se pudo cargar el restaurante:", error));
    return () => {
      active = false;
    };
  }, [setRestaurantName]);

  return (
    <DashboardShell
      workspace="Portal restaurante"
      navGroups={navGroups}
      // The account name until the restaurant's own name arrives.
      profile={{ name: restaurantName ?? user.name, role: "Restaurante" }}
    >
      {children}
    </DashboardShell>
  );
}
