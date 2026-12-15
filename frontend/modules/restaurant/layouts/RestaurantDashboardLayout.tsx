"use client";

import { useEffect, useState, type ReactNode } from "react";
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
  IconRecycle,
  IconUsers,
} from "@/shared/ui/icons";
import type { SessionUser } from "@/shared/types/session";
import { getMyRestaurantName } from "../services/restaurantService";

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
  // The account name until the restaurant's own name arrives.
  const [restaurantName, setRestaurantName] = useState(user.name);

  useEffect(() => {
    let active = true;
    getMyRestaurantName()
      .then((name) => {
        if (active) setRestaurantName(name);
      })
      .catch((error) => console.error("No se pudo cargar el restaurante:", error));
    return () => {
      active = false;
    };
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
