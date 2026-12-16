"use client";

import type { ReactNode } from "react";
import { adminDashboardRoutes } from "@/shared/config/routes";
import {
  DashboardShell,
  type DashboardNavGroup,
} from "@/shared/layout/DashboardShell";
import { RequireSession } from "@/shared/layout/RequireSession";
import { SharedStoresHydrator } from "@/shared/layout/SharedStoresHydrator";
import { IconGrid, IconSettings, IconStorefront } from "@/shared/ui/icons";

export function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const navGroups: DashboardNavGroup[] = [
    {
      caption: "General",
      items: [
        {
          href: adminDashboardRoutes.overview,
          label: "Resumen",
          icon: <IconGrid size={18} />,
        },
      ],
    },
    {
      caption: "Supervisión",
      items: [
        {
          href: adminDashboardRoutes.restaurants,
          label: "Restaurantes",
          icon: <IconStorefront size={18} />,
        },
      ],
    },
    {
      caption: "Plataforma",
      items: [
        {
          href: adminDashboardRoutes.settings,
          label: "Ajustes",
          icon: <IconSettings size={18} />,
        },
      ],
    },
  ];

  return (
    <>
      <SharedStoresHydrator />
      <RequireSession roles={["admin"]}>
        {(user) => (
          <DashboardShell
            workspace="Panel de administración"
            navGroups={navGroups}
            profile={{ name: user.name, role: "Administrador" }}
          >
            {children}
          </DashboardShell>
        )}
      </RequireSession>
    </>
  );
}
